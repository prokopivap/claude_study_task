const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const search = async (req, res, next) => {
  try {
    const { q, categoryId, dateFrom, dateTo, amountMin, amountMax } = req.query;
    const where = { userId: req.user.id };

    if (q && q.trim()) {
      where.description = { contains: q.trim() };
    }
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

    const transactions = await prisma.transaction.findMany({
      where,
      include: { category: { select: { id: true, name: true } } },
      orderBy: { date: 'desc' },
      take: 100,
    });

    res.json(transactions);
  } catch (err) {
    next(err);
  }
};

module.exports = { search };
