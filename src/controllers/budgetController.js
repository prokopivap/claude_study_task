const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const getAll = async (req, res, next) => {
  try {
    const budgets = await prisma.budget.findMany({
      where: { userId: req.user.id },
      orderBy: { month: 'desc' },
    });
    res.json(budgets);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { month, limit } = req.body;
    if (!month || limit === undefined) {
      return res.status(400).json({ error: 'month and limit are required' });
    }
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ error: 'month must be in YYYY-MM format' });
    }
    if (parseFloat(limit) <= 0) {
      return res.status(400).json({ error: 'limit must be greater than 0' });
    }

    const budget = await prisma.budget.create({
      data: { month, limit: parseFloat(limit), userId: req.user.id },
    });
    res.status(201).json(budget);
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Budget for this month already exists' });
    }
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.budget.findFirst({
      where: { id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Budget not found' });

    const { limit } = req.body;
    if (limit === undefined) {
      return res.status(400).json({ error: 'limit is required' });
    }
    if (parseFloat(limit) <= 0) {
      return res.status(400).json({ error: 'limit must be greater than 0' });
    }

    const budget = await prisma.budget.update({
      where: { id },
      data: { limit: parseFloat(limit) },
    });
    res.json(budget);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, create, update };
