const request = require('supertest');
const express = require('express');
const { isAuthenticated } = require('../src/middleware/auth');
const errorHandler = require('../src/middleware/errorHandler');

describe('Authorization middleware', () => {
  let appUnauth;
  let appAuth;

  beforeAll(() => {
    // Unauthenticated app
    appUnauth = express();
    appUnauth.use(express.json());
    appUnauth.use((req, _res, next) => {
      req.isAuthenticated = () => false;
      next();
    });
    appUnauth.get('/protected', isAuthenticated, (_req, res) => res.json({ ok: true }));
    appUnauth.use(errorHandler);

    // Authenticated app
    appAuth = express();
    appAuth.use(express.json());
    appAuth.use((req, _res, next) => {
      req.user = { id: 1 };
      req.isAuthenticated = () => true;
      next();
    });
    appAuth.get('/protected', isAuthenticated, (_req, res) => res.json({ ok: true }));
    appAuth.use(errorHandler);
  });

  it('returns 401 when not authenticated', async () => {
    const res = await request(appUnauth).get('/protected');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Unauthorized');
  });

  it('allows access when authenticated', async () => {
    const res = await request(appAuth).get('/protected');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('all CRUD routes return 401 without session', async () => {
    const routes = [
      ['GET', '/categories'],
      ['POST', '/categories'],
      ['GET', '/transactions'],
      ['POST', '/transactions'],
      ['GET', '/budget'],
      ['POST', '/budget'],
      ['GET', '/search'],
    ];

    const categoriesRoutes = require('../src/routes/categories');
    const transactionsRoutes = require('../src/routes/transactions');
    const budgetRoutes = require('../src/routes/budget');
    const searchRoutes = require('../src/routes/search');

    const unauthApp = express();
    unauthApp.use(express.json());
    unauthApp.use((req, _res, next) => { req.isAuthenticated = () => false; next(); });
    unauthApp.use('/categories', categoriesRoutes);
    unauthApp.use('/transactions', transactionsRoutes);
    unauthApp.use('/budget', budgetRoutes);
    unauthApp.use('/search', searchRoutes);
    unauthApp.use(errorHandler);

    for (const [method, path] of routes) {
      const res = await request(unauthApp)[method.toLowerCase()](path);
      expect(res.status).toBe(401);
    }
  });
});
