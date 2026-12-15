const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const airlines = [
  { code: 'ET', name: 'Ethiopian Airlines' },
  { code: 'EK', name: 'Emirates' },
  { code: 'EY', name: 'Etihad Airways' },
  { code: 'FZ', name: 'flydubai' },
  { code: 'G9', name: 'Air Arabia' },
  { code: 'KQ', name: 'Kenya Airways' },
  { code: 'MS', name: 'EgyptAir' },
  { code: 'QR', name: 'Qatar Airways' },
  { code: 'SV', name: 'Saudia' },
  { code: 'TK', name: 'Turkish Airlines' },
  { code: 'XY', name: 'flynas' },
];

async function main() {
  let count = 0;
  for (const airline of airlines) {
    try {
      await prisma.airline.upsert({
        where: { code: airline.code },
        update: {},
        create: {
          code: airline.code,
          name: airline.name,
          status: true,
        },
      });
      console.log('Verified airline: ' + airline.code);
      count++;
    } catch (e) {
      console.log('Failed to add airline: ' + airline.code, e.message);
    }
  }
  console.log(`\nSuccessfully added/verified ${count} Airlines.`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
