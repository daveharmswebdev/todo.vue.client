<script setup lang="ts">
import { onUnmounted } from 'vue';
import { useTodosWebSocket } from './composables/useTodosWebSocket';

const { todos, status } = useTodosWebSocket();

// const todos = ref<TodoItem[]>([]);
// const status = ref<'connecting' | 'open' | 'closed' | 'error'>('closed');

let ws: WebSocket | null = null;
let reconnectTimer: number | null = null;

// function handleMessage(ev: MessageEvent) {
//   try {
//     const payload = JSON.parse(ev.data);
//     // payload may be an array of items or a single item
//     if (Array.isArray(payload)) {
//       // assume array of items; replace list
//       todos.value = payload as TodoItem[];
//     } else if (payload && typeof payload === 'object') {
//       // single item
//       const item = payload as TodoItem;
//       // replace if exists, otherwise add
//       const idx = todos.value.findIndex(t => t.id === item.id);
//       if (idx >= 0) todos.value[idx] = item;
//       else todos.value.push(item);
//     }
//   } catch (err) {
//     // ignore parse errors but set status
//     console.error('Failed to parse WS message', err);
//   }
// }

// function connect() {
//   if (ws) return;
//   status.value = 'connecting';
//   ws = new WebSocket(WS_URL);

//   ws.addEventListener('open', () => {
//     status.value = 'open';
//     console.info('WebSocket connected');
//   });

//   ws.addEventListener('message', handleMessage);

//   ws.addEventListener('close', () => {
//     status.value = 'closed';
//     ws = null;
//     // try reconnect after a short delay
//     if (reconnectTimer) window.clearTimeout(reconnectTimer);
//     reconnectTimer = window.setTimeout(() => {
//       reconnectTimer = null;
//       connect();
//     }, 2000);
//   });

//   ws.addEventListener('error', ev => {
//     console.error('WebSocket error', ev);
//     status.value = 'error';
//     // close socket to trigger reconnect logic
//     try {
//       ws?.close();
//     } catch {}
//   });
// }

// onMounted(() => {
//   connect();
// });

onUnmounted(() => {
  if (reconnectTimer) window.clearTimeout(reconnectTimer);
  reconnectTimer = null;
  if (ws) {
    try {
      ws.close();
    } catch {}
    ws = null;
  }
});
</script>

<template>
  <div class="app-root">
    <h1>Todos (WebSocket)</h1>
    <p class="status">
      Connection: <strong>{{ status }}</strong> — Items: {{ todos.length }}
      <pre>{{ todos }}</pre>
    </p>

    <ul class="todo-list">
      <li v-for="t in todos" :key="t.id" :class="{ completed: t.completed }">
        <h3>{{ t.title }}</h3>
        <p class="meta">{{ t.region }} • {{ t.status }}</p>
        <p class="desc">{{ t.description }}</p>
        <p class="timestamps">Created: {{ t.createdAt }} — Updated: {{ t.updatedAt }}</p>
      </li>
    </ul>

    <p v-if="!todos.length" class="empty">No items yet — waiting for server...</p>
  </div>
</template>

<style scoped>
.app-root {
  max-width: 800px;
  margin: 2rem auto;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    Roboto,
    'Helvetica Neue',
    Arial;
}
.status {
  color: #444;
  margin-bottom: 1rem;
}
.todo-list {
  list-style: none;
  padding: 0;
  display: grid;
  gap: 1rem;
}
.todo-list li {
  border: 1px solid #e5e7eb;
  padding: 1rem;
  border-radius: 6px;
  background: #fff;
}
.todo-list li.completed {
  opacity: 0.7;
}
.meta {
  color: #6b7280;
  font-size: 0.9rem;
}
.desc {
  margin-top: 0.5rem;
}
.timestamps {
  margin-top: 0.75rem;
  font-size: 0.85rem;
  color: #9ca3af;
}
.empty {
  color: #6b7280;
  font-style: italic;
}
</style>
