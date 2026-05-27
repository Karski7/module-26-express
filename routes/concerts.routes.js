const createCrudRouter = require('./createCrudRouter');

const normalizeConcert = (concert) => ({
  day: Number(concert.day),
  price: Number(concert.price),
});

module.exports = (db) => createCrudRouter(db, 'concerts', { normalize: normalizeConcert });
