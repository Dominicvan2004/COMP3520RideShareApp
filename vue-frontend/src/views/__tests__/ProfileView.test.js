import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub } from '@vue/test-utils';

import ProfileView from '@/views/ProfileView.vue';
import { getProfile, updateProfile, uploadProfilePicture, removeProfilePicture } from '@/api/backend';
import { logOut, setCurrentUser } from '@/session';

// Replace the profile calls with fakes, so no request reaches the FastAPI backend.
vi.mock('@/api/backend', async (importOriginal) => ({
  ...(await importOriginal()),
  getProfile: vi.fn(),
  updateProfile: vi.fn(),
  uploadProfilePicture: vi.fn(),
  removeProfilePicture: vi.fn(),
}));

// Fake login session: user 3 is logged in.
vi.mock('@/session', async () => {
  const { ref } = await import('vue');
  return { currentUser: ref({ user_id: 3 }), setCurrentUser: vi.fn(), logOut: vi.fn() };
});

// Skip the real image resizing (jsdom has no canvas).
vi.mock('@/utils/image', () => ({ fileToSquareJpegBase64: vi.fn().mockResolvedValue('BASE64') }));

const push = vi.fn();
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }));

const USER = { user_id: 3, full_name: 'Sam Lee', tru_email: 'sam@mytru.ca', phone_number: '2505550100', role: 'passenger', has_pfp: false };
const STATS = { rides_taken: 7, rides_shared: 2, rating: 4.9 };
const VEHICLE = { vehicle_id: 1, driver_id: 3, make: 'Honda', model: 'Civic', year: 2019, license_plate: '7XYZ204', seats_capacity: 4 };

function profile(user = {}, vehicle = null) {
  return { ok: true, status: 200, data: { user: { ...USER, ...user }, vehicle, stats: STATS } };
}

async function mountProfile() {
  const wrapper = mount(ProfileView, { global: { stubs: { RouterLink: RouterLinkStub } } });
  await flushPromises();
  return wrapper;
}

function button(wrapper, text) {
  return wrapper.findAll('button').find((b) => b.text() === text);
}

async function fillVehicle(wrapper) {
  await wrapper.find('input[placeholder="e.g. Honda"]').setValue('Honda');
  await wrapper.find('input[placeholder="e.g. Civic"]').setValue('Civic');
  await wrapper.find('input[placeholder="e.g. 2019"]').setValue('2019');
  await wrapper.find('input[placeholder="e.g. 4"]').setValue('4');
  await wrapper.find('input[placeholder="e.g. 7XYZ204"]').setValue('7xyz204');
}

describe('ProfileView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getProfile).mockResolvedValue(profile());
  });

  it('loads and shows the profile (read)', async () => {
    vi.mocked(getProfile).mockResolvedValue(profile({ role: 'driver' }, VEHICLE));
    const wrapper = await mountProfile();

    expect(getProfile).toHaveBeenCalledWith(3);
    const text = wrapper.text();
    expect(text).toContain('Sam Lee');
    expect(text).toContain('sam@mytru.ca');
    expect(text).toContain('2505550100');
    expect(text).toContain('Driver');
    expect(text).toContain('Honda Civic · 2019 · 7XYZ204 · 4 seats');
    expect(text).toContain('4.9');
  });

  it('says when a passenger has no vehicle', async () => {
    const wrapper = await mountProfile();

    expect(wrapper.text()).toContain('Passenger');
    expect(wrapper.text()).toContain('No vehicle added');
  });

  it('fills the edit form with the current info', async () => {
    const wrapper = await mountProfile();

    await button(wrapper, 'Edit').trigger('click');

    expect(wrapper.find('input[type="email"]').element.value).toBe('sam@mytru.ca');
    expect(wrapper.find('input[type="tel"]').element.value).toBe('2505550100');
  });

  it('saves a new email and phone (update)', async () => {
    vi.mocked(updateProfile).mockResolvedValue(profile({ tru_email: 'new@mytru.ca', phone_number: '2505559999' }));
    const wrapper = await mountProfile();

    await button(wrapper, 'Edit').trigger('click');
    await wrapper.find('input[type="email"]').setValue('new@mytru.ca');
    await wrapper.find('input[type="tel"]').setValue('250 555 9999');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(updateProfile).toHaveBeenCalledWith(3, { tru_email: 'new@mytru.ca', phone_number: '2505559999', role: 'passenger' });
    expect(wrapper.find('form').exists()).toBe(false);
    expect(wrapper.text()).toContain('new@mytru.ca');
  });

  it('makes drivers add a vehicle before saving', async () => {
    const wrapper = await mountProfile();

    await button(wrapper, 'Edit').trigger('click');
    await button(wrapper, 'Driver').trigger('click');
    await wrapper.find('form').trigger('submit');

    expect(wrapper.find('[role="alert"]').text()).toContain('Drivers need to add their vehicle.');
    expect(updateProfile).not.toHaveBeenCalled();
  });

  it('saves the driver role with the vehicle', async () => {
    vi.mocked(updateProfile).mockResolvedValue(profile({ role: 'driver' }, VEHICLE));
    const wrapper = await mountProfile();

    await button(wrapper, 'Edit').trigger('click');
    await button(wrapper, 'Driver').trigger('click');
    await fillVehicle(wrapper);
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(updateProfile).toHaveBeenCalledWith(3, {
      tru_email: 'sam@mytru.ca',
      phone_number: '2505550100',
      role: 'driver',
      vehicle: { make: 'Honda', model: 'Civic', year: 2019, license_plate: '7XYZ204', seats_capacity: 4 },
    });
    expect(wrapper.text()).toContain('Honda Civic');
  });

  it('shows the backend error and stays in edit mode', async () => {
    vi.mocked(updateProfile).mockResolvedValue({ ok: false, status: 409, data: { detail: 'That email is already used by another account.' } });
    const wrapper = await mountProfile();

    await button(wrapper, 'Edit').trigger('click');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('That email is already used by another account.');
    expect(wrapper.find('form').exists()).toBe(true);
  });

  it('uploads a profile picture (create)', async () => {
    vi.mocked(uploadProfilePicture).mockResolvedValue({ ok: true, status: 200, data: { has_pfp: true } });
    const wrapper = await mountProfile();

    const input = wrapper.find('input[type="file"]');
    Object.defineProperty(input.element, 'files', { value: [new File(['x'], 'me.png', { type: 'image/png' })] });
    await input.trigger('change');
    await flushPromises();

    expect(uploadProfilePicture).toHaveBeenCalledWith(3, 'BASE64');
    expect(wrapper.find('img[alt="Your profile picture"]').exists()).toBe(true);
  });

  it('removes the profile picture (delete)', async () => {
    vi.mocked(getProfile).mockResolvedValue(profile({ has_pfp: true }));
    vi.mocked(removeProfilePicture).mockResolvedValue({ ok: true, status: 200, data: { has_pfp: false } });
    const wrapper = await mountProfile();

    await button(wrapper, 'Remove').trigger('click');
    await flushPromises();

    expect(removeProfilePicture).toHaveBeenCalledWith(3);
    expect(wrapper.find('img[alt="Your profile picture"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('SL'); // initials instead
  });

  it('logs out and goes to the login page', async () => {
    const wrapper = await mountProfile();

    await button(wrapper, 'Log out').trigger('click');

    expect(logOut).toHaveBeenCalled();
    expect(setCurrentUser).toHaveBeenCalled(); // the loaded profile was saved to the session first
    expect(push).toHaveBeenCalledWith({ name: 'login' });
  });
});
