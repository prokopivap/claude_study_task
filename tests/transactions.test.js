const request = require('supertest');
const { buildTestApp } = require('./helpers/testApp');
const { prisma, seedTestUser, cleanDb } = require('./helpers/db');

describe('Transactions API', () => {
  let app;
  let categoryId;
  let transactionId;

  beforeAll(async () => {
    app = buildTestApp();
    await seedTestUser();
    await cleanDb();
    const cat = await prisma.category.create({ data: { name: 'Test Category', userId: 1 } });
    categoryId = cat.id;
  });

  afterAll(async () => {
    await cleanDb();
    await prisma.$disconnect();
  });

  it('GET /transactions — returns empty list', async () => {
    const res = await request(app).get('/transactions');
    expect(res.status).toBe(200);
    expect(res.body.transactions).toEqual([]);
    expect(res.body.total).toBe(0);
  });

  it('POST /transactions — creates a transaction', async () => {
    const res = await request(app).post('/transactions').send({
      amount: 49.99,
      date: '2026-04-01',
      description: 'Lunch',
      categoryId,
    });
    expect(res.status).toBe(201);
    expect(res.body.amount).toBe(49.99);
    expect(res.body.category.name).toBe('Test Category');
    transactionId = res.body.id;
  });

  it('POST /transactions — rejects missing amount', async () => {
    const res = await request(app).post('/transactions').send({ categoryId });
    expect(res.status).toBe(400);
  });

  it('POST /transactions — rejects unknown category', async () => {
    const res = await request(app).post('/transactions').send({ amount: 10, categoryId: 99999 });
    expect(res.status).toBe(404);
  });

  it('GET /transactions — returns transaction with category', async () => {
    const res = await request(app).get('/transactions');
    expect(res.status).toBe(200);
    expect(res.body.transactions[0].description).toBe('Lunch');
  });

  it('GET /transactions — filters by categoryId', async () => {
    const res = await request(app).get(`/transactions?categoryId=${categoryId}`);
    expect(res.status).toBe(200);
    expect(res.body.transactions.length).toBeGreaterThan(0);
  });

  it('PUT /transactions/:id — updates transaction', async () => {
    const res = await request(app).put(`/transactions/${transactionId}`).send({ amount: 55 });
    expect(res.status).toBe(200);
    expect(res.body.amount).toBe(55);
  });

  it('PUT /transactions/:id — 404 for unknown id', async () => {
    const res = await request(app).put('/transactions/99999').send({ amount: 10 });
    expect(res.status).toBe(404);
  });

  it('DELETE /transactions/:id — deletes transaction', async () => {
    const res = await request(app).delete(`/transactions/${transactionId}`);
    expect(res.status).toBe(204);
  });

  it('DELETE /transactions/:id — 404 after deletion', async () => {
    const res = await request(app).delete(`/transactions/${transactionId}`);
    expect(res.status).toBe(404);
  });
});
