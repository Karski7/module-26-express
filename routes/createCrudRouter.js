const express = require('express');

const getNextId = (items) => {
  if (!items.length) return 1;
  return Math.max(...items.map((item) => Number(item.id))) + 1;
};

const createCrudRouter = (db, collectionName, options = {}) => {
  const router = express.Router();

  router.get('/', (req, res) => {
    res.json(db[collectionName]);
  });

  router.get('/:id', (req, res) => {
    const item = db[collectionName].find((entry) => entry.id === Number(req.params.id));
    if (!item) return res.status(404).json({ message: `${collectionName} item not found` });
    return res.json(item);
  });

  router.post('/', (req, res) => {
    const validationError = options.validateCreate?.(req.body, db[collectionName]);
    if (validationError) return res.status(validationError.status || 400).json({ message: validationError.message });

    const item = {
      id: getNextId(db[collectionName]),
      ...req.body,
    };
    if (options.normalize) Object.assign(item, options.normalize(item));
    db[collectionName].push(item);
    return res.status(201).json(item);
  });

  router.put('/:id', (req, res) => {
    const index = db[collectionName].findIndex((entry) => entry.id === Number(req.params.id));
    if (index === -1) return res.status(404).json({ message: `${collectionName} item not found` });

    const item = {
      ...db[collectionName][index],
      ...req.body,
      id: Number(req.params.id),
    };
    if (options.normalize) Object.assign(item, options.normalize(item));
    db[collectionName][index] = item;
    return res.json(item);
  });

  router.delete('/:id', (req, res) => {
    const index = db[collectionName].findIndex((entry) => entry.id === Number(req.params.id));
    if (index === -1) return res.status(404).json({ message: `${collectionName} item not found` });
    const [removed] = db[collectionName].splice(index, 1);
    return res.json(removed);
  });

  return router;
};

module.exports = createCrudRouter;
