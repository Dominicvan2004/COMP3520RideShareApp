import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub, enableAutoUnmount } from '@vue/test-utils';

import BookingsView from '@/views/BookingsView.vue';
import { cancelBooking, getBookings, getTrips, payBooking } from '@/api/backend';
import { currentUser } from '@/session';

// Fake API calls, so no request reaches the FastAPI backend
vi.mock('@/api/backend', async (importOriginal) => ({
  ...(await importOriginal()),
  getBookings: vi.fn(),
  getTrips: vi.fn(),
  cancelBooking: vi.fn(),
  payBooking: vi.fn(),
}));

vi.mock('@/session', async () => {
  const { ref } = await import('vue');
  return { currentUser: ref(null) };
});

// Unmount each page after its test, so it doesn't react to the next test's session
enableAutoUnmount(afterEach);

const PASSENGER = { user_id: 6, full_name: 'Jhon Pork', role: 'passenger' };
const DRIVER = { user_id: 5, full_name: 'Lila Fry', role: 'driver' };

// A ride as GET /get_rides returns it
function ride(id, fields = {}) {
  return {
    ride_id: id,
    driver_id: 5,
    vehicle_id: 1,
    origin: 'Kamloops, Downtown London Drugs',
    destination: 'Clearwater, Shell Gas station',
    departure_time: '2030-01-15 09:30',
    available_seats: 3,
    seats_left: 2,
    price_per_seat: 18,
    driver: { user_id: 5, full_name: 'Lila Fry', has_pfp: false, rating: 4.9 },
    vehicle: { make: 'Toyota', model: 'Prius', year: 2019, seats_capacity: 4 },
    ...fields,
  };
}

function booking(id, rideFields = {}, fields = {}) {
  const r = ride(id, rideFields);
  return { booking_id: id, ride_id: r.ride_id, passenger_id: 6, seats_booked: 2, booking_status: 'confirmed', ride: r, ...fields };
}

const UPCOMING = booking(12);
const LATER = booking(13, { origin: 'TRU, Old Main', destination: 'Sun Peaks', departure_time: '2030-02-01 07:00' }, { seats_booked: 1 });
const PAST = booking(4, { origin: 'Aberdeen', departure_time: '2020-05-01 10:00' });
const CANCELLED = booking(7, { origin: 'Valleyview' }, { booking_status: 'cancelled' });

function ok(data) {
  return { ok: true, status: 200, data };
}

async function mountBookings() {
  const wrapper = mount(BookingsView, { global: { stubs: { RouterLink: RouterLinkStub } } });
  await flushPromises();
  return wrapper;
}

function cardTitles(wrapper) {
  return wrapper.findAll('article').map((card) => card.find('.place-name').text());
}

function button(wrapper, text) {
  return wrapper.findAll('button').find((b) => b.text() === text);
}

describe('BookingsView (passenger)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentUser.value = PASSENGER;
    vi.mocked(getBookings).mockResolvedValue(ok([PAST, LATER, CANCELLED, UPCOMING]));
  });

  it('shows upcoming bookings with only fields the database has', async () => {
    const wrapper = await mountBookings();

    expect(getBookings).toHaveBeenCalledWith(6);
    expect(getTrips).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('Your bookings');
    expect(wrapper.text()).toContain('Upcoming (2)');
    expect(wrapper.text()).toContain('Past (2)');
    expect(cardTitles(wrapper)).toEqual(['Kamloops', 'TRU']);

    const card = wrapper.findAll('article')[0];
    expect(card.text()).toContain('Confirmed');
    expect(card.text()).toContain('$36'); // 2 seats x $18
    expect(card.text()).toContain('Downtown London Drugs');
    expect(card.text()).toContain('Clearwater');
    expect(card.text()).toContain('2 seats · Booking #12');
    expect(card.text()).toContain('Lila Fry · ★ 4.9');
    expect(card.text()).toContain('Toyota Prius 2019');

    // Dropped from the Figma: no photo, passenger switch, messaging or help link
    expect(card.find('.band').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Are you a passenger');
    expect(wrapper.text()).not.toContain('Message');
    expect(wrapper.text()).not.toContain('Get help');
  });

  it('shows past and cancelled bookings under Past', async () => {
    const wrapper = await mountBookings();

    await button(wrapper, 'Past (2)').trigger('click');

    expect(cardTitles(wrapper)).toEqual(['Valleyview', 'Aberdeen']);
    const [cancelled, past] = wrapper.findAll('article');
    expect(cancelled.text()).toContain('Cancelled');
    expect(past.text()).toContain('Completed');
    expect(wrapper.findAll('button').some((b) => b.text() === 'Cancel booking')).toBe(false);
  });

  it('pays for an upcoming booking using a card token', async () => {
    vi.mocked(payBooking).mockResolvedValue(ok({ ok: true }));
    const wrapper = await mountBookings();

    const firstCard = wrapper.findAll('article')[0];
    await firstCard.findAll('button').find((b) => b.text() === 'Pay now').trigger('click');
    await flushPromises();

    expect(payBooking).toHaveBeenCalledWith({
      booking_id: 12,
      passenger_id: 6,
      payment_method_id: 'pm_card_visa',
    });
    expect(firstCard.text()).toContain('Paid');
  });

  it('shows an error if payment fails', async () => {
    vi.mocked(payBooking).mockResolvedValue({ ok: false, status: 400, data: { detail: 'Card declined.' } });
    const wrapper = await mountBookings();

    const firstCard = wrapper.findAll('article')[0];
    await firstCard.findAll('button').find((b) => b.text() === 'Pay now').trigger('click');
    await flushPromises();

    expect(firstCard.find('[role="alert"]').text()).toBe('Card declined.');
    expect(firstCard.text()).not.toContain('Paid');
  });

  it('cancels a booking after asking', async () => {
    vi.mocked(cancelBooking).mockResolvedValue(ok({ ...UPCOMING, booking_status: 'cancelled' }));
    const wrapper = await mountBookings();

    await wrapper.findAll('article')[0].findAll('button').find((b) => b.text() === 'Cancel booking').trigger('click');
    expect(wrapper.text()).toContain('Cancel this booking?');
    expect(cancelBooking).not.toHaveBeenCalled();

    await button(wrapper, 'Yes, cancel').trigger('click');
    await flushPromises();

    expect(cancelBooking).toHaveBeenCalledWith(12, 6);
    expect(wrapper.text()).toContain('Upcoming (1)');
    expect(wrapper.text()).toContain('Past (3)');
    expect(cardTitles(wrapper)).toEqual(['TRU']);
  });

  it('keeps the booking when cancelling fails', async () => {
    vi.mocked(cancelBooking).mockResolvedValue({ ok: false, status: 422, data: { detail: 'This ride has already left.' } });
    const wrapper = await mountBookings();

    await wrapper.findAll('article')[0].findAll('button').find((b) => b.text() === 'Cancel booking').trigger('click');
    await button(wrapper, 'Yes, cancel').trigger('click');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').text()).toBe('This ride has already left.');
    expect(cardTitles(wrapper)).toEqual(['Kamloops', 'TRU']);
  });

  it('points to Explore when there are no bookings', async () => {
    vi.mocked(getBookings).mockResolvedValue(ok([]));
    const wrapper = await mountBookings();

    expect(wrapper.text()).toContain('No upcoming bookings');
    expect(wrapper.find('.message').findComponent(RouterLinkStub).props('to')).toEqual({ name: 'explore' });
  });

  it('shows an error and loads again on "Try again"', async () => {
    vi.mocked(getBookings).mockResolvedValueOnce({ ok: false, status: 0, data: 'Request failed.' });
    const wrapper = await mountBookings();

    expect(wrapper.find('[role="alert"]').text()).toContain("Couldn't reach the server.");

    await button(wrapper, 'Try again').trigger('click');
    await flushPromises();
    expect(cardTitles(wrapper)).toEqual(['Kamloops', 'TRU']);
  });
});

describe('BookingsView (driver)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    currentUser.value = DRIVER;
  });

  it('shows the rides the driver posted and who booked them', async () => {
    vi.mocked(getTrips).mockResolvedValue(ok([
      { ...ride(2, { origin: 'TRU, Old Main' }), seats_booked: 2, passengers: [{ booking_id: 3, full_name: 'Jhon Pork', seats_booked: 2 }] },
      { ...ride(3, { origin: 'Aberdeen', departure_time: '2020-01-01 08:00' }), seats_booked: 0, passengers: [] },
    ]));
    const wrapper = await mountBookings();

    expect(getTrips).toHaveBeenCalledWith(5);
    expect(getBookings).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('Your trips');
    expect(wrapper.text()).toContain('Upcoming (1)');
    expect(wrapper.text()).toContain('Past (1)');

    const card = wrapper.findAll('article')[0];
    expect(card.text()).toContain('TRU');
    expect(card.text()).toContain('$18');
    expect(card.text()).toContain('2/3 seats booked · Ride #2');
    expect(card.text()).toContain('Jhon Pork');
    expect(card.text()).toContain('2 seats');
    expect(card.text()).not.toContain('Cancel booking');

    await button(wrapper, 'Past (1)').trigger('click');
    expect(wrapper.findAll('article')[0].text()).toContain('No one has booked yet.');
    expect(wrapper.findAll('article')[0].text()).toContain('Completed');
  });

  it('points to Post a ride when the driver has no trips', async () => {
    vi.mocked(getTrips).mockResolvedValue(ok([]));
    const wrapper = await mountBookings();

    expect(wrapper.text()).toContain('No upcoming trips');
    expect(wrapper.find('.message').findComponent(RouterLinkStub).props('to')).toEqual({ name: 'post-ride' });
  });
});