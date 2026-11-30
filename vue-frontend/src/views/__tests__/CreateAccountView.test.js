import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub } from '@vue/test-utils';

import CreateAccountView from '@/views/CreateAccountView.vue';
import { signUp } from '@/api/backend';
import { setCurrentUser } from '@/session';

// Replace signUp with a fake, so no request reaches the FastAPI backend.
vi.mock('@/api/backend', async (importOriginal) => ({
  ...(await importOriginal()),
  signUp: vi.fn(),
}));

// Fake login session, so the tests can check who gets logged in.
vi.mock('@/session', () => ({ setCurrentUser: vi.fn() }));

// Fake router, so the tests can check where a successful signup goes.
const push = vi.fn();
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }));

const NEW_USER = { user_id: 5, full_name: 'Sam Lee', tru_email: 'sam@mytru.ca', phone_number: '2505550100', role: 'passenger' };

function mountCreateAccount() {
  return mount(CreateAccountView, {
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
}

async function fillAndSubmit(wrapper, fields = {}) {
  const f = { name: 'Sam Lee', email: 'sam@mytru.ca', phone: '250 555 0100', password: 'secret123', agree: true, ...fields };
  await wrapper.find('input[autocomplete="name"]').setValue(f.name);
  await wrapper.find('input[type="email"]').setValue(f.email);
  await wrapper.find('input[type="tel"]').setValue(f.phone);
  await wrapper.find('input[autocomplete="new-password"]').setValue(f.password);
  await wrapper.find('input[type="checkbox"]').setValue(f.agree);
  await wrapper.find('form').trigger('submit');
}

describe('CreateAccountView', () => {
  beforeEach(() => {
    vi.mocked(signUp).mockReset();
    vi.mocked(setCurrentUser).mockReset();
    push.mockReset();
  });

  it('renders the form fields and Create account button', () => {
    const wrapper = mountCreateAccount();

    expect(wrapper.find('input[autocomplete="name"]').exists()).toBe(true);
    expect(wrapper.find('input[type="email"]').exists()).toBe(true);
    expect(wrapper.find('input[type="tel"]').exists()).toBe(true);
    expect(wrapper.find('input[type="password"]').exists()).toBe(true);
    expect(wrapper.find('button[type="submit"]').text()).toContain('Create account');
  });

  it('lists every problem and does not call the backend when the form is empty', async () => {
    const wrapper = mountCreateAccount();

    await wrapper.find('form').trigger('submit');

    expect(wrapper.findAll('[role="alert"] li')).toHaveLength(5);
    expect(signUp).not.toHaveBeenCalled();
  });

  it('rejects a phone number without 10 or 11 digits', async () => {
    const wrapper = mountCreateAccount();

    await fillAndSubmit(wrapper, { phone: '555' });

    expect(wrapper.find('[role="alert"]').text()).toContain('10 or 11 digits');
    expect(signUp).not.toHaveBeenCalled();
  });

  it('rejects a password with no number', async () => {
    const wrapper = mountCreateAccount();

    await fillAndSubmit(wrapper, { password: 'nonumbers' });

    expect(wrapper.find('[role="alert"]').text()).toContain('8 to 15 characters');
    expect(signUp).not.toHaveBeenCalled();
  });

  it('needs the terms to be accepted', async () => {
    const wrapper = mountCreateAccount();

    await fillAndSubmit(wrapper, { agree: false });

    expect(wrapper.find('[role="alert"]').text()).toContain('Terms of service');
    expect(signUp).not.toHaveBeenCalled();
  });

  it('sends trimmed fields and a digits-only phone number to the backend', async () => {
    vi.mocked(signUp).mockResolvedValue({ ok: true, status: 201, data: NEW_USER });
    const wrapper = mountCreateAccount();

    await fillAndSubmit(wrapper, { name: '  Sam Lee ', email: ' sam@mytru.ca ', phone: '+1 (250) 555-0100' });

    expect(signUp).toHaveBeenCalledWith({
      full_name: 'Sam Lee',
      tru_email: 'sam@mytru.ca',
      password: 'secret123',
      phone_number: '12505550100',
      role: 'passenger',
    });
  });

  it('logs the new user in and goes to Explore after a successful signup', async () => {
    vi.mocked(signUp).mockResolvedValue({ ok: true, status: 201, data: NEW_USER });
    const wrapper = mountCreateAccount();

    await fillAndSubmit(wrapper);
    await flushPromises();

    expect(setCurrentUser).toHaveBeenCalledWith(NEW_USER);
    expect(push).toHaveBeenCalledWith({ name: 'explore' });
  });

  it('shows the backend error when the email is already taken', async () => {
    vi.mocked(signUp).mockResolvedValue({ ok: false, status: 409, data: { detail: 'An account with that email already exists.' } });
    const wrapper = mountCreateAccount();

    await fillAndSubmit(wrapper);
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe('An account with that email already exists.');
    expect(setCurrentUser).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it('says when the backend cannot be reached', async () => {
    vi.mocked(signUp).mockResolvedValue({ ok: false, status: 0, data: 'Request failed (Failed to fetch).' });
    const wrapper = mountCreateAccount();

    await fillAndSubmit(wrapper);
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain("Couldn't reach the server");
    expect(push).not.toHaveBeenCalled();
  });

  it('links back to the Log in page', () => {
    const wrapper = mountCreateAccount();
    // The last link on the page is the "Log in" link in the footer.
    const link = wrapper.findAllComponents(RouterLinkStub).at(-1);

    expect(link.props('to')).toEqual({ name: 'login' });
    expect(link.text()).toBe('Log in');
  });
});
