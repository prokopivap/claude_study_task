const express = require('express');
const session = require('express-session');
const passport = require('passport');
const SQLiteStore = require('connect-sqlite3')(session);

require('./middleware/passport');

const authRoutes = require('./routes/auth');
const categoriesRoutes = require('./routes/categories');
const transactionsRoutes = require('./routes/transactions');
const budgetRoutes = require('./routes/budget');
const searchRoutes = require('./routes/search');

const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

app.use(session({
  store: new SQLiteStore({ db: 'sessions.db', dir: './prisma' }),
  secret: process.env.SESSION_SECRET || 'dev_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 }
}));

app.use(passport.initialize());
app.use(passport.session());

app.use('/auth', authRoutes);
app.use('/categories', categoriesRoutes);
app.use('/transactions', transactionsRoutes);
app.use('/budget', budgetRoutes);
app.use('/search', searchRoutes);

app.use(errorHandler);

module.exports = app;
