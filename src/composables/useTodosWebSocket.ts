import { ref, onMounted, onUnmounted } from 'vue';
import type { TodoItem } from '../types';

const WS_URL = 'ws://localhost:8080';

export function useTodosWebSocket(autoConnect = true) {
  const todos = ref<TodoItem[]>([]);
  const status = ref<'connecting' | 'open' | 'closed' | 'error'>('closed');

  let ws: WebSocket | null = null;
  let reconnectTimer: number | null = null;

  function handleMessage(ev: MessageEvent) {
    try {
      const data = JSON.parse(ev.data);
      console.log('data', data.payload);
      const payload = data.payload;
      if (Array.isArray(payload)) {
        todos.value = payload as TodoItem[];
      } else if (payload && typeof payload === 'object') {
        const item = payload as TodoItem;
        const idx = todos.value.findIndex(t => t.id === item.id);
        if (idx >= 0) todos.value[idx] = item;
        else todos.value.push(item);
      }
    } catch (err) {
      console.error('Failed to parse WS message', err);
    }
  }

  function connect() {
    if (ws) return;
    status.value = 'connecting';
    ws = new WebSocket(WS_URL);

    ws.addEventListener('open', () => {
      status.value = 'open';
      console.info('WebSocket connected');
    });

    ws.addEventListener('message', handleMessage);

    ws.addEventListener('close', () => {
      status.value = 'closed';
      ws = null;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null;
        connect();
      }, 2000);
    });

    ws.addEventListener('error', ev => {
      console.error('WebSocket error', ev);
      status.value = 'error';
      try {
        ws?.close();
      } catch {}
    });
  }

  function disconnect() {
    if (reconnectTimer) window.clearTimeout(reconnectTimer);
    reconnectTimer = null;
    if (ws) {
      try {
        ws.close();
      } catch {}
      ws = null;
    }
    status.value = 'closed';
  }

  onMounted(() => {
    if (autoConnect) connect();
  });
  onUnmounted(() => disconnect());

  return { todos, status, connect, disconnect };
}
