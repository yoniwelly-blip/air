require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const news = await prisma.news.findMany();
  console.log(news);
}

main().finally(() => prisma.$disconnect());
