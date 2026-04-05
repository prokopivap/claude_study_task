const request = require('supertest');
const express = require('express');
const authRoutes = require('../src/routes/auth');
const errorHandler = require('../src/middleware/errorHandler');

describe('Auth routes', () => {
  describe('GET /auth/me — unauthenticated', () => {
    let app;
    beforeAll(() => {
      app = express();
      app.use(express.json());
      // No mock session — simulate unauthenticated request
      app.use((req, _res, next) => {
        req.isAuthenticated = () => false;
        next();
      });
      app.use('/auth', authRoutes);
      app.use(errorHandler);
    });

    it('returns 401 when not authenticated', async () => {
      const res = await request(app).get('/auth/me');
      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Unauthorized');
    });
  });

  describe('GET /auth/me — authenticated', () => {
    let app;
    beforeAll(() => {
      app = express();
      app.use(express.json());
      app.use((req, _res, next) => {
        req.user = { id: 1, name: 'Test', email: 'test@example.com', provider: 'google', createdAt: new Date() };
        req.isAuthenticated = () => true;
        next();
      });
      app.use('/auth', authRoutes);
      app.use(errorHandler);
    });

    it('returns current user', async () => {
      const res = await request(app).get('/auth/me');
      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe('test@example.com');
    });
  });

  describe('POST /auth/logout', () => {
    let app;
    beforeAll(() => {
      app = express();
      app.use(express.json());
      app.use((req, _res, next) => {
        req.isAuthenticated = () => true;
        req.logout = (cb) => cb(null);
        next();
      });
      app.use('/auth', authRoutes);
      app.use(errorHandler);
    });

    it('logs out successfully', async () => {
      const res = await request(app).post('/auth/logout');
      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Logged out');
    });
  });
});
