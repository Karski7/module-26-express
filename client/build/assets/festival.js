const API_URL = '/api';
const MAX_SEATS = 15;

const concertsEl = document.querySelector('#concerts');
const pricesEl = document.querySelector('#prices-list');
const seatsEl = document.querySelector('#seats');
const summaryEl = document.querySelector('#seat-summary');
const form = document.querySelector('#ticket-form');
const statusEl = document.querySelector('#status');

const fetchJson = async (url, options) => {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Request failed');
  return data;
};

const loadConcerts = async () => {
  const concerts = await fetchJson(`${API_URL}/concerts`);
  concertsEl.innerHTML = concerts.map((concert) => `
    <article class="card">
      <h3>${concert.performer}</h3>
      <p>${concert.genre}</p>
      <strong>Day ${concert.day} - $${concert.price}</strong>
    </article>
  `).join('');
  pricesEl.innerHTML = concerts.map((concert) => `
    <li>${concert.performer}: $${concert.price}</li>
  `).join('');
};

const loadSeats = async () => {
  const seats = await fetchJson(`${API_URL}/seats`);
  const takenForDayOne = seats.filter((seat) => seat.day === 1).map((seat) => seat.seat);
  const free = MAX_SEATS - takenForDayOne.length;
  summaryEl.textContent = `Free seats: ${free}/${MAX_SEATS}`;
  seatsEl.innerHTML = Array.from({ length: MAX_SEATS }, (_, index) => {
    const seatNumber = index + 1;
    const isTaken = takenForDayOne.includes(seatNumber);
    return `<span class="seat ${isTaken ? 'taken' : ''}">${seatNumber}</span>`;
  }).join('');
};

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(form));
  statusEl.textContent = 'Booking...';

  try {
    await fetchJson(`${API_URL}/seats`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    statusEl.textContent = 'Seat booked.';
    form.reset();
    await loadSeats();
  } catch (error) {
    statusEl.textContent = error.message;
  }
});

loadConcerts();
loadSeats();
setInterval(loadSeats, 120000);
