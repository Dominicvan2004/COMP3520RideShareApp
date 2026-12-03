const API_BASE = '/api';
const KEY_PREFIX = 'tru_chat_v1_';

const fallbackThreads = new Map();

function loadLocal(threadKey) {
  const storageKey = `${KEY_PREFIX}${threadKey}`;
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    }
  } catch {
    // localStorage can throw in restricted contexts; fall back below
  }
  return fallbackThreads.get(storageKey) ?? [];
}

function saveLocal(threadKey, list) {
  const storageKey = `${KEY_PREFIX}${threadKey}`;
  fallbackThreads.set(storageKey, list);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(storageKey, JSON.stringify(list));
    }
  } catch {
    // ignore quota/privacy errors
  }
}

export async function getChatMessages(threadKey = 'campus-rides') {
  try {
    const res = await fetch(`${API_BASE}/chats/${encodeURIComponent(threadKey)}/messages`);
    if (res.ok) {
      const payload = await res.json();
      const rows = Array.isArray(payload) ? payload : Array.isArray(payload?.messages) ? payload.messages : null;
      if (rows) {
        saveLocal(threadKey, rows);
        return { ok: true, status: res.status, data: rows };
      }
    }
  } catch {
    // no chat backend endpoint yet, use local thread history
  }

  return { ok: true, status: 200, data: loadLocal(threadKey) };
}

export async function sendChatMessage(threadKey, { senderId, senderName, body }) {
  const messageText = String(body ?? '').trim();
  if (!messageText) {
    return { ok: false, status: 400, data: { detail: 'Type a message before sending.' } };
  }

  const entry = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    thread_id: threadKey || 'campus-rides',
    sender_id: senderId ?? null,
    sender_name: senderName || 'You',
    text: messageText,
    created_at: new Date().toISOString(),
  };

  try {
    const res = await fetch(`${API_BASE}/chats/${encodeURIComponent(entry.thread_id)}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    });
    if (res.ok) {
      const saved = await res.json().catch(() => entry);
      const finalMsg = saved && typeof saved === 'object' && saved.text ? saved : entry;
      saveLocal(entry.thread_id, [...loadLocal(entry.thread_id), finalMsg]);
      return { ok: true, status: res.status, data: finalMsg };
    }
  } catch {
    // keep working locally when backend chat route isn't there
  }

  saveLocal(entry.thread_id, [...loadLocal(entry.thread_id), entry]);
  return { ok: true, status: 201, data: entry };
}
