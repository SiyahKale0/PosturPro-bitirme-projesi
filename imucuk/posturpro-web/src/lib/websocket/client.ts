import type { ConnectionState, SensorReading, SensorId } from '@/types';

type Listener = (reading: SensorReading) => void;
type StateListener = (state: ConnectionState) => void;

export class PostureWebSocket {
  private ws: WebSocket | null = null;
  private url: string;
  private listeners = new Set<Listener>();
  private stateListeners = new Set<StateListener>();
  private state: ConnectionState = { kind: 'idle' };
  private reconnectAttempt = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private shouldReconnect = true;
  private manualClose = false;

  constructor(url: string) {
    this.url = url;
  }

  getState(): ConnectionState {
    return this.state;
  }

  setUrl(url: string) {
    if (url === this.url) return;
    this.url = url;
    this.reconnect();
  }

  connect() {
    if (typeof window === 'undefined') return;
    this.manualClose = false;
    this.shouldReconnect = true;
    this.openSocket();
  }

  close() {
    this.manualClose = true;
    this.shouldReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        /* noop */
      }
      this.ws = null;
    }
    this.updateState({ kind: 'closed', reason: 'manual' });
  }

  reconnect() {
    this.close();
    this.manualClose = false;
    this.shouldReconnect = true;
    this.reconnectAttempt = 0;
    this.openSocket();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  onState(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    listener(this.state);
    return () => this.stateListeners.delete(listener);
  }

  private updateState(state: ConnectionState) {
    this.state = state;
    this.stateListeners.forEach((l) => l(state));
  }

  private openSocket() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.updateState({ kind: 'connecting', attempt: this.reconnectAttempt });

    let ws: WebSocket;
    try {
      ws = new WebSocket(this.url);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'unknown';
      this.updateState({ kind: 'error', message });
      this.scheduleReconnect();
      return;
    }
    this.ws = ws;

    ws.onopen = () => {
      this.reconnectAttempt = 0;
      this.updateState({ kind: 'open' });
    };

    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (
          data &&
          typeof data === 'object' &&
          'id' in data &&
          'pitch' in data &&
          'roll' in data
        ) {
          const id = data.id as SensorId;
          if (id !== 'A' && id !== 'B') return;
          const reading: SensorReading = {
            id,
            pitch: Number(data.pitch),
            roll: Number(data.roll),
            ts: Date.now(),
          };
          this.listeners.forEach((l) => l(reading));
        }
      } catch {
        /* ignore malformed */
      }
    };

    ws.onerror = () => {
      this.updateState({ kind: 'error', message: 'connection error' });
    };

    ws.onclose = (ev) => {
      this.ws = null;
      if (!this.manualClose) {
        this.updateState({
          kind: 'closed',
          reason: ev.reason || `code ${ev.code}`,
        });
        this.scheduleReconnect();
      }
    };
  }

  private scheduleReconnect() {
    if (!this.shouldReconnect) return;
    this.reconnectAttempt++;
    const delay = Math.min(
      30000,
      1000 * Math.pow(1.6, Math.min(this.reconnectAttempt, 8)),
    );
    this.reconnectTimer = setTimeout(() => this.openSocket(), delay);
  }
}
