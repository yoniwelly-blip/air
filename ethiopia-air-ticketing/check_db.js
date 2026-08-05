require('dotenv').config(); const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.news.findMany().then(console.log).finally(() => prisma.());  
