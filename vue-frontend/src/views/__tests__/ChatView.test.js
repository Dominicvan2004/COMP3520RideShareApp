import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import ChatView from '../ChatView.vue';
import { currentUser } from '@/session';
import * as chatApi from '@/api/chat';

function mountChat() {
  return mount(ChatView, {
    global: {
      stubs: {
        AppLayout: { template: '<div><slot /></div>' },
        PageHeading: { props: ['title'], template: '<h1>{{ title }}</h1>' },
      },
    },
  });
}

describe('ChatView', () => {
  beforeEach(() => {
    currentUser.value = { user_id: 7, full_name: 'Alex Rider' };
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
    vi.restoreAllMocks();
  });

  it('shows empty thread state when there are no messages yet', async () => {
    vi.spyOn(chatApi, 'getChatMessages').mockResolvedValue({ ok: true, status: 200, data: [] });

    const wrapper = mountChat();
    await flushPromises();

    expect(wrapper.text()).toContain('No messages in Campus & TRU Rides yet');
  });

  it('sends a new message and clears the input box', async () => {
    vi.spyOn(chatApi, 'getChatMessages').mockResolvedValue({ ok: true, status: 200, data: [] });
    const sendSpy = vi.spyOn(chatApi, 'sendChatMessage').mockResolvedValue({
      ok: true,
      status: 201,
      data: {
        id: 'm1',
        thread_id: 'campus-rides',
        sender_id: 7,
        sender_name: 'Alex Rider',
        text: 'Running 5 mins late by Old Main',
        created_at: '2026-12-02T17:00:00.000Z',
      },
    });

    const wrapper = mountChat();
    await flushPromises();

    const input = wrapper.find('#chat-input');
    await input.setValue('Running 5 mins late by Old Main');
    await wrapper.find('form.composer').trigger('submit');
    await flushPromises();

    expect(sendSpy).toHaveBeenCalledWith('campus-rides', {
      senderId: 7,
      senderName: 'Alex Rider',
      body: 'Running 5 mins late by Old Main',
    });
    expect(wrapper.text()).toContain('Running 5 mins late by Old Main');
    expect(input.element.value).toBe('');
  });

  it('blocks sending an empty or whitespace-only message', async () => {
    vi.spyOn(chatApi, 'getChatMessages').mockResolvedValue({ ok: true, status: 200, data: [] });
    const sendSpy = vi.spyOn(chatApi, 'sendChatMessage');

    const wrapper = mountChat();
    await flushPromises();

    await wrapper.find('#chat-input').setValue('   ');
    await wrapper.find('form.composer').trigger('submit');
    await flushPromises();

    expect(sendSpy).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('Type a message before sending.');
  });

  it('switches threads when another tab pill is clicked', async () => {
    const getSpy = vi
      .spyOn(chatApi, 'getChatMessages')
      .mockResolvedValueOnce({ ok: true, status: 200, data: [] })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        data: [
          {
            id: 'b1',
            thread_id: 'bookings-chat',
            sender_id: 2,
            sender_name: 'Jordan',
            text: 'See you by the library entrance',
            created_at: '2026-12-02T18:15:00.000Z',
          },
        ],
      });

    const wrapper = mountChat();
    await flushPromises();

    const bookingsPill = wrapper.findAll('button.thread-pill').find((b) => b.text().includes('My Trips & Bookings'));
    await bookingsPill.trigger('click');
    await flushPromises();

    expect(getSpy).toHaveBeenLastCalledWith('bookings-chat');
    expect(wrapper.text()).toContain('See you by the library entrance');
  });
});
