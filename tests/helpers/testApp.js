const express = require('express');
const { mockUser } = require('./testSession');
const errorHandler = require('../../src/middleware/errorHandler');

const categoriesRoutes = require('../../src/routes/categories');
const transactionsRoutes = require('../../src/routes/transactions');
const budgetRoutes = require('../../src/routes/budget');
const searchRoutes = require('../../src/routes/search');
const authRoutes = require('../../src/routes/auth');

/**
 * Builds a minimal Express app with mocked authentication.
 * Avoids real passport/session/SQLite setup in tests.
 */
function buildTestApp() {
  const app = express();
  app.use(express.json());

  // Mock authentication — injects req.user for all routes
  app.use((req, _res, next) => {
    req.user = mockUser;
    req.isAuthenticated = () => true;
    req.logout = (cb) => cb(null);
    next();
  });

  app.use('/auth', authRoutes);
  app.use('/categories', categoriesRoutes);
  app.use('/transactions', transactionsRoutes);
  app.use('/budget', budgetRoutes);
  app.use('/search', searchRoutes);
  app.use(errorHandler);

  return app;
}

module.exports = { buildTestApp };
