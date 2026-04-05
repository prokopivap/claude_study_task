const request = require('supertest');
const { buildTestApp } = require('./helpers/testApp');
const { prisma, seedTestUser, cleanDb } = require('./helpers/db');

describe('Categories API', () => {
  let app;
  let createdId;

  beforeAll(async () => {
    app = buildTestApp();
    await seedTestUser();
    await cleanDb();
  });

  afterAll(async () => {
    await cleanDb();
    await prisma.$disconnect();
  });

  it('GET /categories — returns empty array initially', async () => {
    const res = await request(app).get('/categories');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(0);
  });

  it('POST /categories — creates a category', async () => {
    const res = await request(app).post('/categories').send({ name: 'Food' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Food');
    createdId = res.body.id;
  });

  it('POST /categories — rejects duplicate name', async () => {
    const res = await request(app).post('/categories').send({ name: 'Food' });
    expect(res.status).toBe(409);
  });

  it('POST /categories — rejects empty name', async () => {
    const res = await request(app).post('/categories').send({ name: '' });
    expect(res.status).toBe(400);
  });

  it('GET /categories — returns created category', async () => {
    const res = await request(app).get('/categories');
    expect(res.status).toBe(200);
    expect(res.body.some((c) => c.name === 'Food')).toBe(true);
  });

  it('PUT /categories/:id — updates name', async () => {
    const res = await request(app).put(`/categories/${createdId}`).send({ name: 'Groceries' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Groceries');
  });

  it('PUT /categories/:id — 404 for unknown id', async () => {
    const res = await request(app).put('/categories/99999').send({ name: 'X' });
    expect(res.status).toBe(404);
  });

  it('DELETE /categories/:id — deletes when no transactions', async () => {
    const res = await request(app).delete(`/categories/${createdId}`);
    expect(res.status).toBe(204);
  });

  it('DELETE /categories/:id — blocks deletion when transactions exist', async () => {
    // Create category + transaction
    const cat = await prisma.category.create({ data: { name: 'Bills', userId: 1 } });
    await prisma.transaction.create({
      data: { amount: 100, categoryId: cat.id, userId: 1 },
    });

    const res = await request(app).delete(`/categories/${cat.id}`);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/transactions/i);
  });
});
