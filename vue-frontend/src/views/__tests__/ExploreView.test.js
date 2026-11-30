import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount, flushPromises, RouterLinkStub } from '@vue/test-utils';

import ExploreView from '@/views/ExploreView.vue';
import { bookRide, getBookings, getRides } from '@/api/backend';
import { currentUser } from '@/session';

// Replace getRides with a fake, so no request reaches the FastAPI backend.
vi.mock('@/api/backend', async (importOriginal) => ({
  ...(await importOriginal()),
  getRides: vi.fn(),
  getBookings: vi.fn(),
  bookRide: vi.fn(),
}));

// Fake login session.
vi.mock('@/session', async () => {
  const { ref } = await import('vue');
  return { currentUser: ref({ user_id: 3, full_name: 'Sam Lee' }) };
});

// Rides as GET /get_rides returns them. Dates are far in the future so none count as past.
function ride(id, fields = {}) {
  return {
    ride_id: id,
    driver_id: 5,
    vehicle_id: 1,
    origin: 'Old Main, Campus Dr',
    destination: 'Curling center, Seymour St',
    departure_time: '2030-01-15 08:30',
    available_seats: 3,
    seats_left: 3,
    price_per_seat: 6,
    driver: { user_id: 5, full_name: 'Lila Fry', has_pfp: false, rating: 4.9 },
    vehicle: { make: 'Honda', model: 'Civic', year: 2019, seats_capacity: 4 },
    ...fields,
  };
}

const KAMLOOPS = ride(1, { origin: 'Kamloops, London Drugs', destination: 'Clearwater, Shell Gas Station', price_per_seat: 36, departure_time: '2030-01-16 09:30', seats_left: 1 });
const TRU = ride(2, { origin: 'Aberdeen, Costco', destination: 'TRU, Arts and Education Building', price_per_seat: 8, departure_time: '2030-01-15 11:15', seats_left: 2 });
const PAST = ride(3, { origin: 'Old ride', departure_time: '2020-01-01 10:00' });
const FULL = ride(4, { origin: 'Full ride', seats_left: 0 });

function ok(data) {
  return { ok: true, status: 200, data };
}

async function mountExplore() {
  const wrapper = mount(ExploreView, { global: { stubs: { RouterLink: RouterLinkStub } } });
  await flushPromises();
  return wrapper;
}

// The "from" place name on each card, in the order shown.
function shownOrigins(wrapper) {
  return wrapper.findAll('article').map((card) => card.find('.place-name').text());
}

describe('ExploreView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getRides).mockResolvedValue(ok([KAMLOOPS, TRU, PAST, FULL]));
    vi.mocked(getBookings).mockResolvedValue(ok([]));
    currentUser.value = { user_id: 3, full_name: 'Sam Lee' };
  });

  it('shows posted rides with their driver, vehicle, price and seats', async () => {
    const wrapper = await mountExplore();

    expect(getRides).toHaveBeenCalled();
    const card = wrapper.findAll('article')[1]; // Kamloops leaves second
    expect(card.text()).toContain('Kamloops');
    expect(card.text()).toContain('London Drugs');
    expect(card.text()).toContain('Clearwater');
    expect(card.text()).toContain('$36');
    expect(card.text()).toContain('1 seat left');
    expect(card.text()).toContain('Lila Fry · ★ 4.9');
    expect(card.text()).toContain('Honda Civic');
    expect(wrapper.text()).not.toContain('Good morning');
  });

  it('hides rides that already left or are full, soonest first', async () => {
    const wrapper = await mountExplore();

    expect(shownOrigins(wrapper)).toEqual(['Aberdeen', 'Kamloops']);
    expect(wrapper.text()).toContain('2 rides');
  });

  it('searches by pickup and destination', async () => {
    const wrapper = await mountExplore();

    await wrapper.find('input[aria-label="Destination"]').setValue('clearwater');
    expect(shownOrigins(wrapper)).toEqual(['Kamloops']);

    await wrapper.find('input[aria-label="Destination"]').setValue('');
    await wrapper.find('input[aria-label="Pickup location"]').setValue('aber');
    expect(shownOrigins(wrapper)).toEqual(['Aberdeen']);
  });

  it('swaps pickup and destination', async () => {
    const wrapper = await mountExplore();

    await wrapper.find('input[aria-label="Pickup location"]').setValue('TRU');
    await wrapper.find('button[aria-label="Swap pickup and destination"]').trigger('click');

    expect(wrapper.find('input[aria-label="Pickup location"]').element.value).toBe('');
    expect(wrapper.find('input[aria-label="Destination"]').element.value).toBe('TRU');
    expect(shownOrigins(wrapper)).toEqual(['Aberdeen']);
  });

  it('only shows rides with enough free seats for the passengers', async () => {
    const wrapper = await mountExplore();

    const chip = wrapper.findAll('button').find((b) => b.text() === '1 passenger');
    await chip.trigger('click');

    expect(wrapper.text()).toContain('2 passengers');
    expect(shownOrigins(wrapper)).toEqual(['Aberdeen']);
  });

  it('filters by departure date', async () => {
    const wrapper = await mountExplore();

    await wrapper.find('input[type="date"]').setValue('2030-01-16');

    expect(shownOrigins(wrapper)).toEqual(['Kamloops']);
  });

  it('sorts by price and filters by max price', async () => {
    const wrapper = await mountExplore();

    await wrapper.findAll('button').find((b) => b.text() === 'Filters').trigger('click');
    await wrapper.findAll('button').find((b) => b.text() === 'Cheapest').trigger('click');
    expect(shownOrigins(wrapper)).toEqual(['Aberdeen', 'Kamloops']);

    await wrapper.find('input[aria-label="Max price per seat"]').setValue('10');
    expect(shownOrigins(wrapper)).toEqual(['Aberdeen']);
  });

  it('says when nothing matches and clears the search', async () => {
    const wrapper = await mountExplore();

    await wrapper.find('input[aria-label="Destination"]').setValue('Vancouver');
    expect(wrapper.findAll('article')).toHaveLength(0);
    expect(wrapper.text()).toContain('No rides match your search');

    await wrapper.findAll('button').find((b) => b.text() === 'Clear search and filters').trigger('click');
    expect(shownOrigins(wrapper)).toEqual(['Aberdeen', 'Kamloops']);
  });

  it('says when there are no rides yet', async () => {
    vi.mocked(getRides).mockResolvedValue(ok([]));
    const wrapper = await mountExplore();

    expect(wrapper.text()).toContain('No rides yet');
  });

  it('shows an error and loads again on "Try again"', async () => {
    vi.mocked(getRides).mockResolvedValueOnce({ ok: false, status: 0, data: 'Request failed.' });
    const wrapper = await mountExplore();

    expect(wrapper.find('[role="alert"]').text()).toContain("Couldn't reach the server.");

    await wrapper.findAll('button').find((b) => b.text() === 'Try again').trigger('click');
    await flushPromises();
    expect(shownOrigins(wrapper)).toEqual(['Aberdeen', 'Kamloops']);
  });

  describe('booking', () => {
    function bookButton(card) {
      return card.findAll('button').find((b) => b.text().startsWith('Book'));
    }

    it('lets a passenger book a ride for the chosen number of passengers', async () => {
      currentUser.value = { user_id: 6, full_name: 'Jhon Pork', role: 'passenger' };
      vi.mocked(bookRide).mockResolvedValue({ ok: true, status: 201, data: { booking_id: 9 } });
      const wrapper = await mountExplore();

      await wrapper.findAll('button').find((b) => b.text() === '1 passenger').trigger('click');
      const card = wrapper.findAll('article')[0]; // Aberdeen, 2 seats left
      expect(bookButton(card).text()).toBe('Book 2 seats');
      await bookButton(card).trigger('click');
      await flushPromises();

      expect(bookRide).toHaveBeenCalledWith({ ride_id: 2, passenger_id: 6, seats_booked: 2 });
      expect(card.text()).toContain('Booked');
      expect(card.text()).toContain('View in Bookings');
    });

    it('marks rides the passenger already booked', async () => {
      currentUser.value = { user_id: 6, full_name: 'Jhon Pork', role: 'passenger' };
      vi.mocked(getBookings).mockResolvedValue(ok([
        { booking_id: 1, ride_id: 1, booking_status: 'confirmed' },
        { booking_id: 2, ride_id: 2, booking_status: 'cancelled' },
      ]));
      const wrapper = await mountExplore();

      expect(getBookings).toHaveBeenCalledWith(6);
      const [aberdeen, kamloops] = wrapper.findAll('article');
      expect(kamloops.text()).toContain('Booked');
      expect(bookButton(kamloops)).toBeUndefined();
      expect(bookButton(aberdeen).text()).toBe('Book 1 seat');
    });

    it('shows the reason when a booking fails', async () => {
      currentUser.value = { user_id: 6, full_name: 'Jhon Pork', role: 'passenger' };
      vi.mocked(bookRide).mockResolvedValue({ ok: false, status: 409, data: { detail: 'This ride is full.' } });
      const wrapper = await mountExplore();

      const card = wrapper.findAll('article')[0];
      await bookButton(card).trigger('click');
      await flushPromises();

      expect(card.find('[role="alert"]').text()).toBe('This ride is full.');
      expect(bookButton(card)).toBeDefined();
    });

    it("doesn't offer booking to drivers", async () => {
      currentUser.value = { user_id: 4, full_name: 'Max Verstappen', role: 'driver' };
      const wrapper = await mountExplore();

      expect(wrapper.findAll('article')).toHaveLength(2);
      expect(wrapper.findAll('button').some((b) => b.text().startsWith('Book'))).toBe(false);
      expect(getBookings).not.toHaveBeenCalled();
    });
  });
});
