import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub } from '@vue/test-utils';

import LoginView from '@/views/LoginView.vue';
import { logIn } from '@/api/backend';

// Replace logIn with a fake, so no request reaches the FastAPI backend.
vi.mock('@/api/backend', async (importOriginal) => ({
  ...(await importOriginal()),
  logIn: vi.fn(),
}));

// Fake router, so the tests can check where a successful login goes.
const push = vi.fn();
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }));

function mountLogin() {
  return mount(LoginView, {
    global: { stubs: { RouterLink: RouterLinkStub } },
  });
}

async function fillAndSubmit(wrapper, email, password) {
  await wrapper.find('input[type="email"]').setValue(email);
  await wrapper.find('input[autocomplete="current-password"]').setValue(password);
  await wrapper.find('form').trigger('submit');
}

describe('LoginView', () => {
  beforeEach(() => {
    vi.mocked(logIn).mockReset();
    push.mockReset();
  });

  it('renders the email field, password field and Log in button', () => {
    const wrapper = mountLogin();

    expect(wrapper.find('input[type="email"]').exists()).toBe(true);
    expect(wrapper.find('input[type="password"]').exists()).toBe(true);
    expect(wrapper.find('button[type="submit"]').text()).toContain('Log in');
  });

  it('shows an error and does not call the backend when fields are empty', async () => {
    const wrapper = mountLogin();

    await wrapper.find('form').trigger('submit');

    expect(wrapper.find('[role="alert"]').text()).toBe('Enter your email and password.');
    expect(logIn).not.toHaveBeenCalled();
  });

  it('shows an error when only the email is filled in', async () => {
    const wrapper = mountLogin();

    await fillAndSubmit(wrapper, 'sam@mytru.ca', '');

    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(logIn).not.toHaveBeenCalled();
  });

  it('calls the backend with the trimmed email and the password', async () => {
    vi.mocked(logIn).mockResolvedValue({ ok: true, status: 200, data: { full_name: 'Sam' } });
    const wrapper = mountLogin();

    await fillAndSubmit(wrapper, '  sam@mytru.ca  ', 'secret1234');

    expect(logIn).toHaveBeenCalledOnce();
    expect(logIn).toHaveBeenCalledWith('sam@mytru.ca', 'secret1234');
  });

  it('goes to the Explore page after a successful login', async () => {
    vi.mocked(logIn).mockResolvedValue({ ok: true, status: 200, data: { full_name: 'Sam', password: 'secret1234' } });
    const wrapper = mountLogin();

    await fillAndSubmit(wrapper, 'sam@mytru.ca', 'secret1234');
    await flushPromises();

    expect(push).toHaveBeenCalledWith({ name: 'explore' });
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    // The backend's raw response (which includes the password) is never shown.
    expect(wrapper.text()).not.toContain('secret1234');
  });

  it('shows an error and stays on the page when the login is wrong', async () => {
    vi.mocked(logIn).mockResolvedValue({ ok: false, status: 500, data: 'Internal Server Error' });
    const wrapper = mountLogin();

    await fillAndSubmit(wrapper, 'sam@mytru.ca', 'wrong');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe("That email and password don't match an account.");
    expect(wrapper.text()).not.toContain('Internal Server Error');
    expect(push).not.toHaveBeenCalled();
  });

  it('says when the backend cannot be reached', async () => {
    vi.mocked(logIn).mockResolvedValue({ ok: false, status: 0, data: 'Request failed (Failed to fetch).' });
    const wrapper = mountLogin();

    await fillAndSubmit(wrapper, 'sam@mytru.ca', 'secret1234');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toContain("Couldn't reach the server");
    expect(push).not.toHaveBeenCalled();
  });

  it('disables the button and shows "Logging in…" while waiting', async () => {
    let finish;
    vi.mocked(logIn).mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const wrapper = mountLogin();

    await fillAndSubmit(wrapper, 'sam@mytru.ca', 'secret1234');

    const button = wrapper.find('button[type="submit"]');
    expect(button.text()).toContain('Logging in…');
    expect(button.attributes('disabled')).toBeDefined();

    finish({ ok: true, status: 200, data: {} });
    await flushPromises();

    expect(button.text()).toContain('Log in');
    expect(button.attributes('disabled')).toBeUndefined();
  });

  it('toggles the password between hidden and visible', async () => {
    const wrapper = mountLogin();
    const toggle = wrapper.find('button[aria-label="Show password"]');

    await toggle.trigger('click');
    expect(wrapper.find('input[autocomplete="current-password"]').attributes('type')).toBe('text');
    expect(toggle.attributes('aria-label')).toBe('Hide password');

    await toggle.trigger('click');
    expect(wrapper.find('input[autocomplete="current-password"]').attributes('type')).toBe('password');
  });

  it('links to the Create account page', () => {
    const wrapper = mountLogin();
    const link = wrapper.findComponent(RouterLinkStub);

    expect(link.props('to')).toEqual({ name: 'create-account' });
    expect(link.text()).toBe('Create account');
  });
});
