const { PrismaClient } = require('@prisma/client');
const { broadcastBudgetAlert } = require('./wsServer');

const prisma = new PrismaClient();

const THRESHOLDS = [50, 80, 100];

async function checkBudgetAlert(userId, transactionDate) {
  const date = transactionDate instanceof Date ? transactionDate : new Date(transactionDate);
  const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

  const budget = await prisma.budget.findFirst({
    where: { userId, month },
  });
  if (!budget) return;

  const startOfMonth = new Date(`${month}-01T00:00:00.000Z`);
  const endOfMonth = new Date(startOfMonth);
  endOfMonth.setMonth(endOfMonth.getMonth() + 1);

  const result = await prisma.transaction.aggregate({
    where: {
      userId,
      date: { gte: startOfMonth, lt: endOfMonth },
    },
    _sum: { amount: true },
  });

  const spent = result._sum.amount ?? 0;
  const percent = (spent / budget.limit) * 100;

  for (const threshold of THRESHOLDS) {
    if (percent >= threshold) {
      broadcastBudgetAlert(userId, {
        type: 'alert',
        threshold,
        month,
        spent: Math.round(spent * 100) / 100,
        budget: budget.limit,
      });
    }
  }
}

module.exports = { checkBudgetAlert };
