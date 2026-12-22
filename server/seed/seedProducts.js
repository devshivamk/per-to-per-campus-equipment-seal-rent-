require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const dns = require('dns');
if (process.env.MONGO_URI && process.env.MONGO_URI.startsWith('mongodb+srv')) {
  try { dns.setServers(['8.8.8.8', '1.1.1.1']); } catch (e) {}
}

const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');

const seedProducts = [
  // ================= 5 PRODUCTS FOR RENT =================
  {
    title: 'Casio fx-991EX ClassWiz Scientific Calculator',
    description: 'High-resolution natural textbook display with 552 functions. Supports spreadsheet calculations, matrix & vector computations, numerical integration, and equation solvers. Perfect for engineering semester exams and daily coursework.',
    categoryName: 'Scientific Calculators',
    condition: 'Like New',
    listingType: 'RENT',
    rentalPricePerDay: 40,
    rentalPricePerHour: 10,
    securityDeposit: 300,
    rentalInventory: 3,
    saleInventory: 0,
    campus: 'AISSMS IOIT',
    images: [
      { url: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=800&auto=format&fit=crop&q=80', publicId: 'sample-calc-1' },
      { url: 'https://images.unsplash.com/photo-1611125832047-1d7ad1e8e485?w=800&auto=format&fit=crop&q=80', publicId: 'sample-calc-2' }
    ],
    moderationStatus: 'approved',
    isActive: true,
    averageRating: 4.8,
    reviewCount: 6
  },
  {
    title: 'Arduino Mega 2560 R3 Complete Sensor & IoT Kit',
    description: 'Original ATmega2560 board with 54 digital I/O pins, 16 analog inputs, and 4 UARTs. Kit includes 37-sensor module pack, 1602 LCD with I2C, breadboard, ultrasonic sensor, SG90 servo motor, relay module, jumper wires, and 9V power supply.',
    categoryName: 'Electronics & Arduino Kits',
    condition: 'Good',
    listingType: 'RENT',
    rentalPricePerDay: 85,
    rentalPricePerHour: 20,
    securityDeposit: 750,
    rentalInventory: 2,
    saleInventory: 0,
    campus: 'AISSMS IOIT',
    images: [
      { url: 'https://images.unsplash.com/photo-1553406830-ef2513450d76?w=800&auto=format&fit=crop&q=80', publicId: 'sample-arduino-1' },
      { url: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=800&auto=format&fit=crop&q=80', publicId: 'sample-arduino-2' }
    ],
    moderationStatus: 'approved',
    isActive: true,
    averageRating: 4.9,
    reviewCount: 9
  },
  {
    title: 'Digital Storage Oscilloscope 100MHz (4 Channels)',
    description: 'Rigol 100MHz 4-channel digital oscilloscope with 1GSa/s real-time sample rate, 12Mpts memory depth, 7-inch WVGA color display, and 4x 100MHz passive probes. Ideal for communications, signals lab, and power electronics capstone projects.',
    categoryName: 'Electrical Lab Equipment',
    condition: 'Like New',
    listingType: 'RENT',
    rentalPricePerDay: 240,
    rentalPricePerHour: 50,
    securityDeposit: 2500,
    rentalInventory: 1,
    saleInventory: 0,
    campus: 'AISSMS IOIT',
    images: [
      { url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80', publicId: 'sample-oscillo-1' }
    ],
    moderationStatus: 'approved',
    isActive: true,
    averageRating: 5.0,
    reviewCount: 4
  },
  {
    title: 'Sony Alpha A6400 4K Mirrorless Camera + 16-50mm Kit',
    description: '24.2MP APS-C sensor with 0.02s real-time autofocus, 4K HDR movie recording, 180-degree tiltable LCD touchscreen, two rechargeable batteries, dual charger, 64GB high-speed V30 SD card, and padded shoulder bag. Great for events, media clubs, and project videos.',
    categoryName: 'Cameras & AV Equipment',
    condition: 'Like New',
    listingType: 'RENT',
    rentalPricePerDay: 450,
    rentalPricePerHour: 90,
    securityDeposit: 3500,
    rentalInventory: 2,
    saleInventory: 0,
    campus: 'AISSMS IOIT',
    images: [
      { url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80', publicId: 'sample-camera-1' },
      { url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800&auto=format&fit=crop&q=80', publicId: 'sample-camera-2' }
    ],
    moderationStatus: 'approved',
    isActive: true,
    averageRating: 4.7,
    reviewCount: 11
  },
  {
    title: 'Mini Drafter & Precision Engineering Drawing Set',
    description: 'Complete engineering graphics drafting set: robust stainless steel clamp mini drafter with unbreakable acrylic scale, 12-piece precision geometry compass set, 30cm triangular scale ruler, 45 & 60 degree set squares, and water-resistant sheet carrying tube.',
    categoryName: 'Engineering Drawing Instruments',
    condition: 'Good',
    listingType: 'RENT',
    rentalPricePerDay: 35,
    rentalPricePerHour: 8,
    securityDeposit: 250,
    rentalInventory: 4,
    saleInventory: 0,
    campus: 'AISSMS IOIT',
    images: [
      { url: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800&auto=format&fit=crop&q=80', publicId: 'sample-drafter-1' }
    ],
    moderationStatus: 'approved',
    isActive: true,
    averageRating: 4.6,
    reviewCount: 7
  },

  // ================= 5 PRODUCTS FOR SALE =================
  {
    title: 'Texas Instruments TI-84 Plus CE Color Graphing Calculator',
    description: 'Sleek, slim design with vibrant backlit color screen and rechargeable battery. Preloaded with polynomial root finder, simultaneous equation solver, and data analysis software. Used gently for one calculus semester, battery holds full charge.',
    categoryName: 'Scientific Calculators',
    condition: 'Like New',
    listingType: 'SALE',
    salePrice: 3800,
    securityDeposit: 0,
    rentalInventory: 0,
    saleInventory: 1,
    campus: 'AISSMS IOIT',
    images: [
      { url: 'https://images.unsplash.com/photo-1564865878688-9a244444042a?w=800&auto=format&fit=crop&q=80', publicId: 'sample-ti84-1' }
    ],
    moderationStatus: 'approved',
    isActive: true,
    averageRating: 4.9,
    reviewCount: 5
  },
  {
    title: 'Raspberry Pi 4 Model B (8GB RAM) with Armor Fan Case',
    description: 'Official 8GB RAM Raspberry Pi 4 board. Includes dual-fan aluminum alloy heatsink enclosure, official 5.1V 3A USB-C power adapter, micro-HDMI to HDMI cable, and high-end 64GB SanDisk Ultra A1 microSD card with pre-installed Linux. Runs cool and silent.',
    categoryName: 'Electronics & Arduino Kits',
    condition: 'New',
    listingType: 'SALE',
    salePrice: 5400,
    securityDeposit: 0,
    rentalInventory: 0,
    saleInventory: 2,
    campus: 'AISSMS COE',
    images: [
      { url: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=800&auto=format&fit=crop&q=80', publicId: 'sample-rpi4-1' }
    ],
    moderationStatus: 'approved',
    isActive: true,
    averageRating: 5.0,
    reviewCount: 8
  },
  {
    title: 'Mechanical Workshop Tool Set with Digital Vernier Caliper',
    description: '46-piece 1/4-inch drive ratchet socket wrench tool kit paired with a 150mm (6-inch) stainless steel digital vernier caliper (0.01mm resolution, extra LR44 battery included), metric feeler gauge, and thread pitch gauge in a portable heavy-duty case.',
    categoryName: 'Mechanical Tools',
    condition: 'Good',
    listingType: 'SALE',
    salePrice: 1250,
    securityDeposit: 0,
    rentalInventory: 0,
    saleInventory: 1,
    campus: 'AISSMS',
    images: [
      { url: 'https://images.unsplash.com/photo-1581147036324-c17ac41dfa6c?w=800&auto=format&fit=crop&q=80', publicId: 'sample-tools-1' }
    ],
    moderationStatus: 'approved',
    isActive: true,
    averageRating: 4.5,
    reviewCount: 3
  },
  {
    title: 'Logitech MX Master 3S Ergonomic Wireless Mouse',
    description: 'Graphite color, 8000 DPI Darkfield sensor that tracks on glass, MagSpeed electromagnetic smart-shift wheel, ultra-quiet clicks, gesture controls, and dual connectivity via Bluetooth or Logi Bolt USB receiver. Includes USB-C charging cable.',
    categoryName: 'Laptops & Computer Accessories',
    condition: 'Like New',
    listingType: 'SALE',
    salePrice: 4200,
    securityDeposit: 0,
    rentalInventory: 0,
    saleInventory: 1,
    campus: 'AISSMS IOIT',
    images: [
      { url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80', publicId: 'sample-mouse-1' }
    ],
    moderationStatus: 'approved',
    isActive: true,
    averageRating: 4.8,
    reviewCount: 12
  },
  {
    title: 'Higher Engineering Mathematics (B.S. Grewal - 44th Edition)',
    description: 'Standard textbook for all engineering branches covering linear algebra, calculus, vector calculus, complex analysis, Fourier series, PDEs, and probability. Very clean condition, no missing pages, neatly covered, includes free GATE engineering formula handbook.',
    categoryName: 'Books & Academic Resources',
    condition: 'Good',
    listingType: 'SALE',
    salePrice: 480,
    securityDeposit: 0,
    rentalInventory: 0,
    saleInventory: 2,
    campus: 'AISSMS IOIT',
    images: [
      { url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80', publicId: 'sample-book-1' }
    ],
    moderationStatus: 'approved',
    isActive: true,
    averageRating: 4.7,
    reviewCount: 15
  }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB for product seeding');

    // Find or create default owner
    let owner = await User.findOne({ email: 'admin@campusgear.com' });
    if (!owner) {
      owner = await User.create({
        name: 'CampusGear Official',
        email: 'admin@campusgear.com',
        passwordHash: 'Admin@123',
        role: 'admin',
        isVerified: true,
        college: 'Main Campus',
        branch: 'Student Services'
      });
      console.log('Created owner user: admin@campusgear.com');
    }

    let rentCount = 0;
    let saleCount = 0;

    for (const item of seedProducts) {
      // Find or create category
      let category = await Category.findOne({ name: item.categoryName });
      if (!category) {
        category = await Category.create({
          name: item.categoryName,
          description: `${item.categoryName} category`,
          icon: 'package'
        });
        console.log(`Created missing category: ${item.categoryName}`);
      }

      const existing = await Product.findOne({ title: item.title });
      if (!existing) {
        const { categoryName, ...productData } = item;
        await Product.create({
          ...productData,
          category: category._id,
          owner: owner._id
        });
        console.log(`✓ Added [${item.listingType}]: ${item.title}`);
        if (item.listingType === 'RENT') rentCount++;
        else if (item.listingType === 'SALE') saleCount++;
      } else {
        console.log(`- Skipped (already exists): ${item.title}`);
      }
    }

    console.log(`\n🎉 Seeding complete! Added ${rentCount} products for RENT and ${saleCount} products for SALE.`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Product seed error:', err.message);
    if (err.message.includes('ENOTFOUND') || err.message.includes('querySrv')) {
      console.log('\n💡 Tip: Your MongoDB Atlas Free Tier cluster is currently paused due to inactivity.');
      console.log('1. Go to https://cloud.mongodb.com and log in.');
      console.log('2. Click the "Resume" button next to your cluster (Cluster0).');
      console.log('3. Wait 1-2 minutes for it to resume, then re-run: npm run seed:products\n');
    }
    process.exit(1);
  }
};

seed();
