<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import AppLayout from '@/layouts/AppLayout.vue';
import PageHeading from '@/components/PageHeading.vue';
import { currentUser } from '@/session';
import { getChatMessages, sendChatMessage } from '@/api/chat';

const threads = [
  { id: 'campus-rides', title: 'Campus & TRU Rides', subtitle: 'Pickup spots, delays & ride coordination' },
  { id: 'bookings-chat', title: 'My Trips & Bookings', subtitle: 'Check in with drivers or riders' },
  { id: 'general-chat', title: 'General Chat', subtitle: 'Quick questions & updates' },
];

const activeThreadId = ref('campus-rides');
const messages = ref([]);
const draft = ref('');
const loading = ref(false);
const sending = ref(false);
const feedback = ref('');

const activeThread = computed(
  () => threads.find((t) => t.id === activeThreadId.value) ?? threads[0]
);

const senderLabel = computed(() => {
  const user = currentUser.value;
  if (!user) return 'Member';
  return user.full_name || user.name || `User #${user.user_id}`;
});

async function loadThread(threadId) {
  loading.value = true;
  feedback.value = '';
  const res = await getChatMessages(threadId);
  loading.value = false;
  if (res.ok) {
    messages.value = Array.isArray(res.data) ? res.data : [];
  } else {
    feedback.value = res.data?.detail || 'Could not load messages.';
  }
}

async function handleSend() {
  feedback.value = '';
  const text = draft.value.trim();
  if (!text) {
    feedback.value = 'Type a message before sending.';
    return;
  }

  sending.value = true;
  const res = await sendChatMessage(activeThreadId.value, {
    senderId: currentUser.value?.user_id ?? null,
    senderName: senderLabel.value,
    body: text,
  });
  sending.value = false;

  if (!res.ok) {
    feedback.value = res.data?.detail || 'Message did not go through.';
    return;
  }

  messages.value = [...messages.value, res.data];
  draft.value = '';
}

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

onMounted(() => {
  loadThread(activeThreadId.value);
});

watch(activeThreadId, (nextId) => {
  loadThread(nextId);
});
</script>

<template>
  <AppLayout>
    <section class="chat-page">
      <PageHeading title="Chat" />
      <p class="chat-sub">{{ activeThread.subtitle }}</p>

      <div class="thread-bar" role="tablist" aria-label="Chat threads">
        <button
          v-for="t in threads"
          :key="t.id"
          type="button"
          class="thread-pill"
          :class="{ 'is-active': t.id === activeThreadId }"
          @click="activeThreadId = t.id"
        >
          {{ t.title }}
        </button>
      </div>

      <div class="chat-panel">
        <p v-if="loading" class="status-note">Loading messages...</p>

        <div v-else-if="messages.length === 0" class="empty-chat">
          No messages in {{ activeThread.title }} yet. Say hi below to start things off.
        </div>

        <ul v-else class="msg-list">
          <li
            v-for="msg in messages"
            :key="msg.id"
            class="msg-bubble"
            :class="{ mine: currentUser?.user_id && msg.sender_id === currentUser.user_id }"
          >
            <div class="msg-meta">
              <span class="msg-author">{{ msg.sender_name || 'Member' }}</span>
              <span v-if="formatTime(msg.created_at)" class="msg-time">{{ formatTime(msg.created_at) }}</span>
            </div>
            <p class="msg-body">{{ msg.text }}</p>
          </li>
        </ul>

        <p v-if="feedback" class="chat-error" role="alert">{{ feedback }}</p>

        <form class="composer" @submit.prevent="handleSend">
          <label class="sr-only" for="chat-input">Message</label>
          <input
            id="chat-input"
            v-model="draft"
            type="text"
            class="composer-input"
            placeholder="Write a message..."
            :disabled="sending"
          />
          <button type="submit" class="send-btn" :disabled="sending">
            {{ sending ? 'Sending...' : 'Send' }}
          </button>
        </form>
      </div>
    </section>
  </AppLayout>
</template>

<style scoped>
.chat-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.chat-sub {
  margin: -6px 0 0;
  color: var(--color-muted);
  font-size: 14px;
}

.thread-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.thread-pill {
  padding: 7px 14px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-text);
  font-size: 13px;
  cursor: pointer;
}

.thread-pill.is-active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-background);
  font-weight: var(--weight-semibold);
}

.chat-panel {
  border: 1px solid var(--color-border);
  border-radius: 14px;
  padding: 16px;
  background: var(--color-surface);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.status-note,
.empty-chat {
  margin: 12px 0;
  color: var(--color-muted);
  font-size: 14px;
}

.msg-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 360px;
  overflow-y: auto;
}

.msg-bubble {
  align-self: flex-start;
  max-width: 82%;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--color-background);
  border: 1px solid var(--color-border);
}

.msg-bubble.mine {
  align-self: flex-end;
  background: var(--color-surface);
  border-color: var(--color-primary);
}

.msg-meta {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: var(--color-muted);
  margin-bottom: 4px;
}

.msg-author {
  font-weight: var(--weight-semibold);
}

.msg-body {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  word-break: break-word;
}

.chat-error {
  margin: 0;
  color: #b91c1c;
  font-size: 13px;
}

.composer {
  display: flex;
  gap: 8px;
}

.composer-input {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: var(--color-text);
  font-size: 14px;
}

.send-btn {
  padding: 10px 18px;
  border-radius: 10px;
  border: none;
  background: var(--color-primary);
  color: var(--color-background);
  font-weight: var(--weight-semibold);
  font-size: 14px;
  cursor: pointer;
}

.send-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
