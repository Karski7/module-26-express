const createCrudRouter = require('./createCrudRouter');

const normalizeSeat = (seat) => ({
  day: Number(seat.day),
  seat: Number(seat.seat),
});

const validateSeat = (seat, seats) => {
  const day = Number(seat.day);
  const seatNumber = Number(seat.seat);
  if (!day || !seatNumber || !seat.client || !seat.email) {
    return { message: 'Missing required seat booking data' };
  }
  const isTaken = seats.some((item) => item.day === day && item.seat === seatNumber);
  if (isTaken) {
    return { status: 409, message: 'The slot is already taken...' };
  }
  return null;
};

module.exports = (db) => createCrudRouter(db, 'seats', {
  normalize: normalizeSeat,
  validateCreate: validateSeat,
});
