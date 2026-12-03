import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub } from '@vue/test-utils';

import PostRideView from '@/views/PostRideView.vue';
import { getProfile, postRide } from '@/api/backend';

vi.mock('@/api/backend', async (importOriginal) => ({
  ...(await importOriginal()),
  getProfile: vi.fn(),
  postRide: vi.fn(),
}));

vi.mock('@/session', async () => {
  const { ref } = await import('vue');
  return { currentUser: ref({ user_id: 5 }), setCurrentUser: vi.fn(), logOut: vi.fn() };
});

const push = vi.fn();
let leaveGuard = null;
vi.mock('vue-router', () => ({
  useRouter: () => ({ push }),
  onBeforeRouteLeave: (fn) => {
    leaveGuard = fn;
  },
}));

const DRIVER = { user_id: 5, full_name: 'Lewis Hamilton', role: 'driver', has_pfp: false };
const VEHICLE = { vehicle_id: 1, driver_id: 5, make: 'Honda', model: 'Civic', year: 2019, license_plate: 'XL119D', seats_capacity: 3 };

function profile(user = {}, vehicle = VEHICLE) {
  return { ok: true, status: 200, data: { user: { ...DRIVER, ...user }, vehicle, stats: {} } };
}

async function mountPage() {
  leaveGuard = null;
  const wrapper = mount(PostRideView, { global: { stubs: { RouterLink: RouterLinkStub } } });
  await flushPromises();
  return wrapper;
}

async function fillForm(wrapper, { seats = '2', price = '6' } = {}) {
  await wrapper.find('#origin').setValue('Old Main, Campus Dr');
  await wrapper.find('#destination').setValue('Curling center, Seymour St');
  await wrapper.find('#date').setValue('2030-01-15');
  await wrapper.find('#time').setValue('08:30');
  await wrapper.find('#seats').setValue(seats);
  await wrapper.find('#price').setValue(price);
}

async function submit(wrapper) {
  await wrapper.find('form').trigger('submit');
  await flushPromises();
}

describe('PostRideView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getProfile).mockResolvedValue(profile());
  });

  it('shows the ride form with the driver\'s vehicle', async () => {
    const wrapper = await mountPage();

    expect(getProfile).toHaveBeenCalledWith(5);
    for (const id of ['#origin', '#destination', '#date', '#time', '#seats', '#price']) {
      expect(wrapper.find(id).exists()).toBe(true);
    }
    expect(wrapper.text()).toContain('Honda Civic · 2019 · XL119D');
    expect(wrapper.text()).toContain('Publish ride');
  });

  it('sends passengers to their profile instead of showing the form', async () => {
    vi.mocked(getProfile).mockResolvedValue(profile({ role: 'passenger' }, null));
    const wrapper = await mountPage();

    expect(wrapper.find('form').exists()).toBe(false);
    expect(wrapper.text()).toContain('Only drivers can post rides');
    const link = wrapper.findAllComponents(RouterLinkStub).find((l) => l.text() === 'Go to profile');
    expect(link.props('to')).toEqual({ name: 'profile' });
  });

  it('asks drivers without a vehicle to add one first', async () => {
    vi.mocked(getProfile).mockResolvedValue(profile({}, null));
    const wrapper = await mountPage();

    expect(wrapper.find('form').exists()).toBe(false);
    expect(wrapper.text()).toContain('Add your vehicle first');
  });

  it('requires pickup, destination and price', async () => {
    const wrapper = await mountPage();

    await submit(wrapper);

    const errors = wrapper.find('[role="alert"]').text();
    expect(errors).toContain('Enter a pickup location.');
    expect(errors).toContain('Enter a destination.');
    expect(errors).toContain('Enter a price per seat');
    expect(postRide).not.toHaveBeenCalled();
  });

  it('only offers as many seats as the vehicle has', async () => {
    const wrapper = await mountPage();

    const seats = wrapper.findAll('#seats option').map((o) => o.element.value);
    expect(seats).toEqual(['1', '2', '3']);
  });

  it('rejects a negative price', async () => {
    const wrapper = await mountPage();

    await fillForm(wrapper, { price: '-2' });
    await submit(wrapper);

    expect(wrapper.find('[role="alert"]').text()).toContain('Enter a price per seat ($0 or more).');
    expect(postRide).not.toHaveBeenCalled();
  });

  it('allows a free ride ($0)', async () => {
    vi.mocked(postRide).mockResolvedValue({ ok: true, status: 201, data: { ride_id: 1, origin: 'A', destination: 'B', departure_time: '2030-01-15 08:30', available_seats: 2, price_per_seat: 0 } });
    const wrapper = await mountPage();

    await fillForm(wrapper, { price: '0' });
    await submit(wrapper);

    expect(postRide).toHaveBeenCalledWith(expect.objectContaining({ price_per_seat: 0 }));
  });

  it('posts the ride and shows the confirmation', async () => {
    const ride = {
      ride_id: 7, driver_id: 5, vehicle_id: 1, origin: 'Old Main, Campus Dr', destination: 'Curling center, Seymour St',
      departure_time: '2030-01-15 08:30', available_seats: 2, price_per_seat: 6,
    };
    vi.mocked(postRide).mockResolvedValue({ ok: true, status: 201, data: ride });
    const wrapper = await mountPage();

    await fillForm(wrapper);
    expect(wrapper.text()).toContain('2 seats � $6 = $12');
    await submit(wrapper);

    expect(postRide).toHaveBeenCalledWith({
      driver_id: 5,
      origin: 'Old Main, Campus Dr',
      destination: 'Curling center, Seymour St',
      departure_time: '2030-01-15 08:30',
      available_seats: 2,
      price_per_seat: 6,
    });
    expect(wrapper.find('form').exists()).toBe(false);
    expect(wrapper.text()).toContain('Your ride is posted');
    expect(wrapper.text()).toContain('Old Main, Campus Dr ? Curling center, Seymour St');
  });

  it('shows the backend\'s error when posting fails', async () => {
    vi.mocked(postRide).mockResolvedValue({ ok: false, status: 422, data: { detail: 'Your vehicle only has 3 seats.' } });
    const wrapper = await mountPage();

    await fillForm(wrapper);
    await submit(wrapper);

    expect(wrapper.find('[role="alert"]').text()).toBe('Your vehicle only has 3 seats.');
    expect(wrapper.find('form').exists()).toBe(true);
  });

  it('shows Unsaved progress popup with Leave without saving and Publish and leave', async () => {
    const wrapper = await mountPage();
    await wrapper.find('#origin').setValue('Old Main, Campus Dr');

    const allowed = leaveGuard({ fullPath: '/explore', name: 'explore' });
    await flushPromises();

    expect(allowed).toBe(false);
    expect(wrapper.text()).toContain('Unsaved progress');
    expect(wrapper.text()).toContain('Leave without saving');
    expect(wrapper.text()).toContain('Publish and leave');
  });

  it('leaves without saving when Leave without saving is clicked', async () => {
    const wrapper = await mountPage();
    await wrapper.find('#origin').setValue('Old Main, Campus Dr');

    leaveGuard({ fullPath: '/explore', name: 'explore' });
    await flushPromises();

    const leaveBtn = wrapper.findAll('button').find((b) => b.text().includes('Leave without saving'));
    await leaveBtn.trigger('click');
    await flushPromises();

    expect(postRide).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith('/explore');
  });

  it('publishes and leaves when Publish and leave is clicked', async () => {
    vi.mocked(postRide).mockResolvedValue({
      ok: true,
      status: 201,
      data: {
        ride_id: 9,
        driver_id: 5,
        origin: 'Old Main, Campus Dr',
        destination: 'Curling center, Seymour St',
        departure_time: '2030-01-15 08:30',
        available_seats: 2,
        price_per_seat: 6,
      },
    });
    const wrapper = await mountPage();
    await fillForm(wrapper);

    leaveGuard({ fullPath: '/explore', name: 'explore' });
    await flushPromises();

    const publishBtn = wrapper.findAll('button').find((b) => b.text().includes('Publish and leave'));
    await publishBtn.trigger('click');
    await flushPromises();

    expect(postRide).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith('/explore');
  });
});
