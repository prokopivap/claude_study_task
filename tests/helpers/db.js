const { PrismaClient } = require('@prisma/client');
const { mockUser } = require('./testSession');

const prisma = new PrismaClient();

async function seedTestUser() {
  return prisma.user.upsert({
    where: { provider_providerId: { provider: mockUser.provider, providerId: String(mockUser.id) } },
    update: {},
    create: {
      id: mockUser.id,
      provider: mockUser.provider,
      providerId: String(mockUser.id),
      name: mockUser.name,
      email: mockUser.email,
    },
  });
}

async function cleanDb() {
  await prisma.transaction.deleteMany({ where: { userId: mockUser.id } });
  await prisma.budget.deleteMany({ where: { userId: mockUser.id } });
  await prisma.category.deleteMany({ where: { userId: mockUser.id } });
}

module.exports = { prisma, seedTestUser, cleanDb };
