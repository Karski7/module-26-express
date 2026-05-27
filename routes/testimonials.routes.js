const createCrudRouter = require('./createCrudRouter');

module.exports = (db) => createCrudRouter(db, 'testimonials');
