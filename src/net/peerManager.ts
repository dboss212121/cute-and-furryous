import Peer, { type DataConnection } from 'peerjs';
import type { NetMessage, PlayerInitConfig } from '../game/types';

export type PeerRole = 'solo' | 'host' | 'guest';

const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomCode(): string {
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
  }
  return out;
}

const PEER_CONFIG = {
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
    ],
  },
};

export interface PeerCallbacks {
  onStatus: (msg: string, connectedCount: number) => void;
  onError: (msg: string) => void;
  onHostMessage: (peerId: string, msg: NetMessage) => void;
  onGuestMessage: (msg: NetMessage) => void;
  onGuestLeft: (peerId: string) => void;
}

export class PeerManager {
  private peer: Peer | null = null;
  private hostConn: DataConnection | null = null;
  private guestConns = new Map<string, DataConnection>();
  public role: PeerRole = 'solo';
  public roomCode = '';
  public peerId = '';
  private cb: PeerCallbacks;

  constructor(cb: PeerCallbacks) {
    this.cb = cb;
  }

  public startHost(code?: string): Promise<string> {
    this.destroy();
    this.role = 'host';
    this.roomCode = (code || generateRoomCode()).toUpperCase();
    const id = `khtd-cf-${this.roomCode}`;

    return new Promise((resolve, reject) => {
      try {
        const peer = new Peer(id, PEER_CONFIG);
        this.peer = peer;

        peer.on('open', (myId) => {
          this.peerId = myId;
          this.cb.onStatus(`Room ${this.roomCode} ready!`, 1);
          resolve(this.roomCode);
        });

        peer.on('connection', (conn) => {
          if (this.guestConns.size >= 3) {
            conn.on('open', () => {
              conn.send({ type: 'error', message: 'Litter box is full (max 4 kittens)!' });
              conn.close();
            });
            return;
          }
          conn.on('open', () => {
            this.guestConns.set(conn.peer, conn);
            this.cb.onStatus(`Co-op kitten connected!`, 1 + this.guestConns.size);
          });
          conn.on('data', (raw) => {
            this.cb.onHostMessage(conn.peer, raw as NetMessage);
          });
          conn.on('close', () => {
            this.guestConns.delete(conn.peer);
            this.cb.onGuestLeft(conn.peer);
            this.cb.onStatus(`A kitten disconnected`, 1 + this.guestConns.size);
          });
          conn.on('error', () => {
            this.guestConns.delete(conn.peer);
            this.cb.onGuestLeft(conn.peer);
          });
        });

        peer.on('error', (err) => {
          const msg =
            err.type === 'unavailable-id'
              ? `Room code ${this.roomCode} is already in use — try again!`
              : `PeerJS hiccup: ${err.message || err.type}`;
          this.cb.onError(msg);
          reject(new Error(msg));
        });
      } catch (e) {
        const msg = 'Could not start co-op room. Playing solo works anytime!';
        this.cb.onError(msg);
        reject(new Error(msg));
      }
    });
  }

  public joinRoom(code: string, config: PlayerInitConfig): Promise<void> {
    this.destroy();
    this.role = 'guest';
    this.roomCode = code.trim().toUpperCase();
    const targetId = `khtd-cf-${this.roomCode}`;

    return new Promise((resolve, reject) => {
      try {
        const peer = new Peer(PEER_CONFIG);
        this.peer = peer;

        peer.on('open', (myId) => {
          this.peerId = myId;
          const conn = peer.connect(targetId, { reliable: true });
          this.hostConn = conn;

          const timeout = setTimeout(() => {
            if (!conn.open) {
              const msg = `Could not reach room ${this.roomCode}. Check code or retry!`;
              this.cb.onError(msg);
              reject(new Error(msg));
            }
          }, 9000);

          conn.on('open', () => {
            clearTimeout(timeout);
            conn.send({ type: 'join_info', config } satisfies NetMessage);
            this.cb.onStatus(`Joined ${this.roomCode}!`, 2);
            resolve();
          });

          conn.on('data', (raw) => {
            this.cb.onGuestMessage(raw as NetMessage);
          });

          conn.on('close', () => {
            this.cb.onError('Host wandered off for a cat nap! (Disconnected)');
          });

          conn.on('error', () => {
            clearTimeout(timeout);
            this.cb.onError('Connection dropped! Check mobile signal and retry.');
          });
        });

        peer.on('error', (err) => {
          const msg =
            err.type === 'peer-unavailable'
              ? `Room ${this.roomCode} not found! Double-check the 4-letter code.`
              : `Co-op error: ${err.message || err.type}`;
          this.cb.onError(msg);
          reject(new Error(msg));
        });
      } catch {
        const msg = 'Could not join room. WebRTC may be blocked on this network.';
        this.cb.onError(msg);
        reject(new Error(msg));
      }
    });
  }

  public sendToGuest(peerId: string, msg: NetMessage): void {
    const conn = this.guestConns.get(peerId);
    if (conn && conn.open) {
      conn.send(msg);
    }
  }

  public broadcast(msg: NetMessage): void {
    for (const conn of this.guestConns.values()) {
      if (conn.open) conn.send(msg);
    }
  }

  public sendToHost(msg: NetMessage): void {
    if (this.hostConn && this.hostConn.open) {
      this.hostConn.send(msg);
    }
  }

  public getGuestCount(): number {
    return this.guestConns.size;
  }

  public destroy(): void {
    try {
      this.hostConn?.close();
    } catch {}
    for (const conn of this.guestConns.values()) {
      try {
        conn.close();
      } catch {}
    }
    this.guestConns.clear();
    try {
      this.peer?.destroy();
    } catch {}
    this.peer = null;
    this.hostConn = null;
  }
}
