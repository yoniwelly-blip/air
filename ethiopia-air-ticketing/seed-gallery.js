const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const DESTINATIONS = [
  {
    title: "Lalibela",
    country: "Ethiopia",
    image: "/lalibela.jpg",
    tag: "Ancient Wonder",
    description: "The 12th-century architectural masterpiece carved downwards into solid volcanic rock.",
  },
  {
    title: "Axum",
    country: "Ethiopia",
    image: "/axum.jpg",
    tag: "Historical Empire",
    description: "The cradle of the ancient Aksumite Empire defined by towering monolithic granite obelisks.",
  },
  {
    title: "Dubai",
    country: "United Arab Emirates",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    tag: "Metropolis",
    description: "A dynamic global hub where soaring skyscrapers meet opulent hospitality and desert luxury.",
  },
  {
    title: "Paris",
    country: "France",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    tag: "Global Capital",
    description: "The timeless capital of art, fashion, and romance framed by iconic historic monuments.",
  },
  {
    title: "Zanzibar",
    country: "Tanzania",
    image: "https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&w=800&q=80",
    tag: "Island Paradise",
    description: "An idyllic tropical archipelago famed for crystal-clear turquoise waters and historic alleys.",
  },
  {
    title: "Simien Mountains",
    country: "Ethiopia",
    image: "https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=800&q=80",
    tag: "Nature & Trekking",
    description: "Breathtaking UNESCO World Heritage jagged escarpments serving as rare wildlife sanctuaries.",
  },
  {
    title: "Mombasa",
    country: "Kenya",
    image: "/mombasa.jpg",
    tag: "Coastal Paradise",
    description: "Kenya's historic coastal gem featuring pristine white-sand beaches, Swahili culture, and turquoise Indian Ocean waters.",
  },
  {
    title: "Gondar",
    country: "Ethiopia",
    image: "/gondar.jpg",
    tag: "Royal Heritage",
    description: "Referred to as Africa's Camelot, featuring majestic 17th-century stone castles and palaces.",
  },
  {
    title: "Rome",
    country: "Italy",
    image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80",
    tag: "Eternal City",
    description: "A sprawling cosmopolitan city with nearly 3,000 years of globally influential art, architecture, and culture.",
  },
  {
    title: "Kyoto",
    country: "Japan",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80",
    tag: "Cultural Haven",
    description: "Famed for its classical Buddhist temples, gardens, imperial palaces, and traditional wooden houses.",
  },
  {
    title: "Cairo",
    country: "Egypt",
    image: "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=800&q=80",
    tag: "Pharaonic Wonder",
    description: "Set on the majestic Nile River, home to medieval Islamic architecture and ancient world pyramids.",
  },
  {
    title: "Cape Town",
    country: "South Africa",
    image: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80",
    tag: "Coastal Majesty",
    description: "A stunning port city beneath Table Mountain, featuring dramatic oceans, vineyards, and vibrant culture.",
  },
];

async function main() {
  console.log('Seeding gallery destinations...');
  let addedCount = 0;
  
  for (const dest of DESTINATIONS) {
    const existing = await prisma.gallery.findFirst({
      where: { title: dest.title }
    });
    
    if (!existing) {
      await prisma.gallery.create({ data: dest });
      console.log(`Added: ${dest.title}`);
      addedCount++;
    }
  }
  
  console.log(`Successfully added/verified ${DESTINATIONS.length} gallery items (${addedCount} new).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
