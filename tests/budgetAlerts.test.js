const { prisma, seedTestUser, cleanDb } = require('./helpers/db');

// Mock broadcastBudgetAlert to capture calls
const broadcasts = [];
jest.mock('../src/websocket/wsServer', () => ({
  broadcastBudgetAlert: (_userId, payload) => broadcasts.push(payload),
  initWebSocket: jest.fn(),
}));

const { checkBudgetAlert } = require('../src/websocket/budgetAlerts');

describe('Budget Alert Logic', () => {
  let categoryId;

  beforeAll(async () => {
    await seedTestUser();
    await cleanDb();
    const cat = await prisma.category.create({ data: { name: 'Alert Test', userId: 1 } });
    categoryId = cat.id;
  });

  afterAll(async () => {
    await cleanDb();
    await prisma.$disconnect();
  });

  beforeEach(() => {
    broadcasts.length = 0;
  });

  it('sends no alert when no budget is set', async () => {
    await prisma.transaction.create({ data: { amount: 100, categoryId, userId: 1 } });
    await checkBudgetAlert(1, new Date('2026-04-05'));
    expect(broadcasts.length).toBe(0);
  });

  it('sends no alert when below 50%', async () => {
    await cleanDb();
    await prisma.budget.create({ data: { month: '2026-04', limit: 1000, userId: 1 } });
    await prisma.transaction.create({
      data: { amount: 400, date: new Date('2026-04-01'), categoryId, userId: 1 },
    });
    await checkBudgetAlert(1, new Date('2026-04-01'));
    expect(broadcasts.length).toBe(0);
  });

  it('sends 50% alert when spent crosses 50%', async () => {
    await cleanDb();
    await prisma.budget.create({ data: { month: '2026-04', limit: 1000, userId: 1 } });
    await prisma.transaction.create({
      data: { amount: 500, date: new Date('2026-04-01'), categoryId, userId: 1 },
    });
    await checkBudgetAlert(1, new Date('2026-04-01'));
    const thresholds = broadcasts.map((b) => b.threshold);
    expect(thresholds).toContain(50);
  });

  it('sends 50% and 80% alerts when spent crosses 80%', async () => {
    await cleanDb();
    await prisma.budget.create({ data: { month: '2026-04', limit: 1000, userId: 1 } });
    await prisma.transaction.create({
      data: { amount: 850, date: new Date('2026-04-01'), categoryId, userId: 1 },
    });
    await checkBudgetAlert(1, new Date('2026-04-01'));
    const thresholds = broadcasts.map((b) => b.threshold);
    expect(thresholds).toContain(50);
    expect(thresholds).toContain(80);
    expect(thresholds).not.toContain(100);
  });

  it('sends all three alerts at 100%', async () => {
    await cleanDb();
    await prisma.budget.create({ data: { month: '2026-04', limit: 1000, userId: 1 } });
    await prisma.transaction.create({
      data: { amount: 1000, date: new Date('2026-04-01'), categoryId, userId: 1 },
    });
    await checkBudgetAlert(1, new Date('2026-04-01'));
    const thresholds = broadcasts.map((b) => b.threshold);
    expect(thresholds).toContain(50);
    expect(thresholds).toContain(80);
    expect(thresholds).toContain(100);
  });

  it('alert payload has correct shape', async () => {
    await cleanDb();
    await prisma.budget.create({ data: { month: '2026-04', limit: 600, userId: 1 } });
    await prisma.transaction.create({
      data: { amount: 543, date: new Date('2026-04-01'), categoryId, userId: 1 },
    });
    await checkBudgetAlert(1, new Date('2026-04-01'));
    const alert80 = broadcasts.find((b) => b.threshold === 80);
    expect(alert80).toMatchObject({
      type: 'alert',
      threshold: 80,
      month: '2026-04',
      budget: 600,
    });
    expect(alert80.spent).toBeCloseTo(543, 1);
  });
});
