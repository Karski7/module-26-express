const path = require('path');
const express = require('express');
const { engine } = require('express-handlebars');
const multer = require('multer');
const cors = require('cors');
const db = require('./db');
const testimonialsRoutes = require('./routes/testimonials.routes');
const concertsRoutes = require('./routes/concerts.routes');
const seatsRoutes = require('./routes/seats.routes');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const PORT = process.env.PORT || 8000;
const allowedImageTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/gif'];

app.engine('hbs', engine({ extname: 'hbs', defaultLayout: 'main' }));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const requireLogin = (req, res) => {
  res.status(401).render('login-required', {
    title: 'Login required',
    message: 'You need to log in to see this page.',
  });
};

app.get(['/', '/home'], (req, res) => {
  res.render('home', { title: 'Home' });
});

app.get('/about', (req, res) => {
  res.render('about', { title: 'About', layout: 'dark' });
});

app.get('/info', (req, res) => {
  res.render('info', { title: 'Info' });
});

app.get('/history', (req, res) => {
  res.render('history', { title: 'History' });
});

app.get(['/user/settings', '/user/panel'], requireLogin);

app.get('/contact', (req, res) => {
  res.render('contact', { title: 'Contact', errors: [] });
});

app.post('/contact', upload.single('projectDesign'), (req, res) => {
  const errors = [];
  const { name, email, message } = req.body;

  if (!name) errors.push('Name is required.');
  if (!email) errors.push('Email is required.');
  if (!message) errors.push('Message is required.');
  if (!req.file) errors.push('Project design file is required.');
  if (req.file && !allowedImageTypes.includes(req.file.mimetype)) {
    errors.push('Project design must be a png, jpg, jpeg, or gif image.');
  }

  if (errors.length) {
    return res.status(422).render('contact', {
      title: 'Contact',
      errors,
      values: req.body,
    });
  }

  return res.render('sent', {
    title: 'Message sent',
    fileName: req.file.originalname,
  });
});

app.use('/api/testimonials', testimonialsRoutes(db));
app.use('/api/concerts', concertsRoutes(db));
app.use('/api/seats', seatsRoutes(db));

app.get('/not-found-demo', (req, res) => {
  res.status(404).render('not-found', { title: '404 not found', layout: false });
});

app.use(express.static(path.join(__dirname, 'client/build')));

app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});
