const { PrismaClient } = require('@prisma/client');
const { checkBudgetAlert } = require('../websocket/budgetAlerts');
const prisma = new PrismaClient();

const getAll = async (req, res, next) => {
  try {
    const { categoryId, dateFrom, dateTo, amountMin, amountMax, page = 1, limit = 50 } = req.query;
    const where = { userId: req.user.id };

    if (categoryId) where.categoryId = parseInt(categoryId);
    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) where.date.gte = new Date(dateFrom);
      if (dateTo) where.date.lte = new Date(dateTo);
    }
    if (amountMin || amountMax) {
      where.amount = {};
      if (amountMin) where.amount.gte = parseFloat(amountMin);
      if (amountMax) where.amount.lte = parseFloat(amountMax);
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: { category: { select: { id: true, name: true } } },
        orderBy: { date: 'desc' },
        skip: (parseInt(page) - 1) * parseInt(limit),
        take: parseInt(limit),
      }),
      prisma.transaction.count({ where }),
    ]);

    res.json({ transactions, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { amount, date, description, categoryId } = req.body;
    if (!amount || !categoryId) {
      return res.status(400).json({ error: 'amount and categoryId are required' });
    }
    const category = await prisma.category.findFirst({
      where: { id: parseInt(categoryId), userId: req.user.id },
    });
    if (!category) return res.status(404).json({ error: 'Category not found' });

    const transaction = await prisma.transaction.create({
      data: {
        amount: parseFloat(amount),
        date: date ? new Date(date) : new Date(),
        description: description ?? null,
        categoryId: parseInt(categoryId),
        userId: req.user.id,
      },
      include: { category: { select: { id: true, name: true } } },
    });

    await checkBudgetAlert(req.user.id, transaction.date);

    res.status(201).json(transaction);
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.transaction.findFirst({
      where: { id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Transaction not found' });

    const { amount, date, description, categoryId } = req.body;
    const data = {};
    if (amount !== undefined) data.amount = parseFloat(amount);
    if (date !== undefined) data.date = new Date(date);
    if (description !== undefined) data.description = description;
    if (categoryId !== undefined) {
      const category = await prisma.category.findFirst({
        where: { id: parseInt(categoryId), userId: req.user.id },
      });
      if (!category) return res.status(404).json({ error: 'Category not found' });
      data.categoryId = parseInt(categoryId);
    }

    const transaction = await prisma.transaction.update({
      where: { id },
      data,
      include: { category: { select: { id: true, name: true } } },
    });

    await checkBudgetAlert(req.user.id, transaction.date);

    res.json(transaction);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const existing = await prisma.transaction.findFirst({
      where: { id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Transaction not found' });

    await prisma.transaction.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, create, update, remove };
