const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Room = require('./models/Room');
const MenuItem = require('./models/MenuItem');
const StaticContent = require('./models/StaticContent');
const Inquiry = require('./models/Inquiry');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Room.deleteMany({});
    await MenuItem.deleteMany({});
    await StaticContent.deleteMany({});
    await Inquiry.deleteMany({});

    // ── Create Staff Accounts ─────────────────────────────────────────────
    const owner = await User.create({
      name: 'Sajiid Ullah Khan',
      email: 'sajiidullahkhan0348@gmail.com',
      phone: '03481093662',
      password: 'owner123456',
      role: 'owner',
    });
    console.log('✅ Owner created:', owner.email);

    const manager = await User.create({
      name: 'Hotel Manager',
      email: 'manager@greenhilton.com',
      phone: '03001234567',
      password: 'manager123456',
      role: 'manager',
    });
    console.log('✅ Manager created:', manager.email);

    const receptionist = await User.create({
      name: 'Front Desk',
      email: 'reception@greenhilton.com',
      phone: '03009876543',
      password: 'reception123456',
      role: 'receptionist',
    });
    console.log('✅ Receptionist created:', receptionist.email);

    // ── Create Guest ──────────────────────────────────────────────────────
    const guest = await User.create({
      name: 'Test Guest',
      email: 'guest@test.com',
      phone: '03001112233',
      password: 'guest123456',
      role: 'guest',
    });
    console.log('✅ Guest created:', guest.email);

    // ── Create Rooms ──────────────────────────────────────────────────────
    const rooms = await Room.insertMany([
      {
        name: 'Deluxe Mountain View Room',
        type: 'room',
        description: 'Spacious room with panoramic views of Shangla mountains. Features a king-size bed, modern bathroom, and private balcony.',
        price: 8000,
        capacity: 2,
        amenities: ['WiFi', 'TV', 'AC', 'Balcony', 'Room Service', 'Mountain View'],
        images: [{ url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800', publicId: '' }],
        roomNumber: '101',
      },
      {
        name: 'Standard Double Room',
        type: 'room',
        description: 'Comfortable room with double bed, perfect for couples. Includes complimentary breakfast.',
        price: 5000,
        capacity: 2,
        amenities: ['WiFi', 'TV', 'Breakfast', 'Hot Water'],
        images: [{ url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800', publicId: '' }],
        roomNumber: '102',
      },
      {
        name: 'Family Suite',
        type: 'room',
        description: 'Large family suite with separate living area, two bedrooms, and stunning valley views.',
        price: 15000,
        capacity: 6,
        amenities: ['WiFi', 'TV', 'AC', 'Kitchen', 'Living Room', 'Mountain View', 'Room Service'],
        images: [{ url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', publicId: '' }],
        roomNumber: '201',
      },
      {
        name: 'Economy Single Room',
        type: 'room',
        description: 'Clean and cozy single room ideal for solo travelers exploring Shangla.',
        price: 3000,
        capacity: 1,
        amenities: ['WiFi', 'Hot Water', 'Breakfast'],
        images: [{ url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', publicId: '' }],
        roomNumber: '103',
      },
    ]);
    console.log(`✅ ${rooms.length} rooms created`);

    // ── Create Hall ───────────────────────────────────────────────────────
    await Room.create({
      name: 'Green Hilton Grand Wedding Hall',
      type: 'hall',
      description: 'An exquisite wedding hall nestled in the mountains of Shangla Top. Features a grand stage, professional lighting, premium sound system, and can accommodate up to 500 guests with catering facilities.',
      price: 150000,
      capacity: 500,
      amenities: ['Grand Stage', 'Sound System', 'Professional Lighting', 'Catering Kitchen', 'Parking for 100 cars', 'Bridal Suite', 'Photography Area', 'Garden Entrance'],
      images: [{ url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800', publicId: '' }],
    });
    console.log('✅ Wedding hall created');

    // ── Create Menu Items ─────────────────────────────────────────────────
    const menuItems = await MenuItem.insertMany([
      { name: 'Chicken Karahi',      description: 'Traditional Peshawari karahi with fresh spices',    price: 1200, category: 'main-course' },
      { name: 'Mutton Biryani',      description: 'Aromatic basmati rice with tender mutton',           price: 800,  category: 'rice' },
      { name: 'Seekh Kebab',         description: 'Minced meat kebabs grilled on charcoal',             price: 600,  category: 'bbq' },
      { name: 'Chicken Tikka',       description: 'Marinated chicken pieces grilled to perfection',     price: 700,  category: 'bbq' },
      { name: 'Chapli Kebab',        description: 'Famous Peshawari chapli kebabs',                     price: 500,  category: 'appetizers' },
      { name: 'Dal Makhani',         description: 'Creamy black lentils slow-cooked overnight',         price: 400,  category: 'main-course' },
      { name: 'Naan',                description: 'Fresh tandoori naan bread',                          price: 50,   category: 'main-course' },
      { name: 'Green Tea (Kahwa)',   description: 'Traditional Pashtun green tea with cardamom',        price: 150,  category: 'beverages' },
      { name: 'Mango Lassi',         description: 'Fresh mango yogurt drink',                           price: 200,  category: 'beverages' },
      { name: 'Kheer',               description: 'Traditional rice pudding with cardamom & nuts',      price: 250,  category: 'desserts' },
      { name: 'Gulab Jamun',         description: 'Sweet milk dumplings in rose syrup',                 price: 200,  category: 'desserts' },
      { name: 'Pulao',               description: 'Fragrant Afghani-style rice with meat',              price: 700,  category: 'rice' },
    ]);
    console.log(`✅ ${menuItems.length} menu items created`);

    // ── Create Static Content ─────────────────────────────────────────────
    await StaticContent.create({
      page: 'about',
      content: {
        title: 'About Green Hilton Hotel',
        body: 'Nestled in the breathtaking mountains of Shangla Top, KPK, Pakistan, Green Hilton Hotel offers a serene escape from the hustle and bustle of city life. Surrounded by lush green forests, crystal-clear streams, and panoramic mountain vistas, our hotel is the perfect destination for travelers seeking peace, adventure, and traditional Pashtun hospitality.\n\nEstablished with a vision to bring world-class hospitality to the beautiful Shangla region, we take pride in offering exceptional service while preserving the natural beauty that surrounds us.',
        mission: 'To provide world-class hospitality experiences that celebrate the natural beauty of Shangla while honoring our Pashtun traditions of warmth and generosity.',
        features: [
          'Luxurious rooms with panoramic mountain views',
          'Authentic Pashtun & Pakistani cuisine',
          'Grand wedding & event hall',
          'Guided mountain treks & nature walks',
          '24/7 room service & concierge',
          'Free WiFi throughout the property',
          'Scenic garden & outdoor dining',
        ],
      },
    });

    await StaticContent.create({
      page: 'contact',
      content: {
        address: 'Green Hilton Hotel, Main Road, Shangla Top, District Shangla, KPK, Pakistan',
        phone: '03481093662',
        email: 'sajiidullahkhan0348@gmail.com',
        hours: 'Open 24 Hours, 7 Days a Week',
        mapNote: 'Located at the peak of Shangla Top, accessible via Alpuri-Shangla Road',
      },
    });
    console.log('✅ Static content created');

    // ── Create Sample Inquiries with Staff Responses ───────────────────────
    await Inquiry.insertMany([
      {
        name: 'Ali Hassan',
        email: 'guest@test.com',
        phone: '03001112233',
        serviceType: 'hall',
        message: 'I would like to inquire about booking the wedding hall for 400 guests on 15th September. What are your packages and availability?',
        eventDate: new Date('2026-09-15'),
        guestCount: 400,
        status: 'resolved',
        staffResponse: 'Thank you for your interest in our Grand Wedding Hall! We do have availability on September 15th. Our hall can comfortably seat 400 guests and the booking fee is PKR 150,000 which includes stage setup, sound system, and basic lighting. Our catering team can also arrange a full meal package starting from PKR 1,200 per head. Please contact us on 03481093662 to finalize the booking.',
        respondedAt: new Date(),
        respondedBy: manager._id,
        staffNotes: 'Guest is serious. Offered meal package as upsell.',
      },
      {
        name: 'Sara Khan',
        email: 'guest@test.com',
        phone: '03001112233',
        serviceType: 'restaurant',
        message: 'Do you offer group dining packages for 30-40 people? We are planning a corporate lunch.',
        guestCount: 35,
        status: 'in-progress',
        staffResponse: 'Hello Sara! Yes, we offer group dining packages. We can arrange a set menu for 35 people at PKR 800 per head (Karahi, Biryani, Naan, and dessert). Please let us know your preferred date and we will confirm the reservation.',
        respondedAt: new Date(),
        respondedBy: receptionist._id,
      },
      {
        name: 'Tariq Mehmood',
        email: 'tariq@example.com',
        phone: '03331234567',
        serviceType: 'general',
        message: 'What outdoor activities do you offer? I am planning a 3-day trip with my family.',
        status: 'new',
      },
    ]);
    console.log('✅ Sample inquiries created');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n--- Staff Login (use /admin/login) ---');
    console.log('Owner:        sajiidullahkhan0348@gmail.com / owner123456');
    console.log('Manager:      manager@greenhilton.com / manager123456');
    console.log('Receptionist: reception@greenhilton.com / reception123456');
    console.log('\n--- Guest Login (use /login) ---');
    console.log('Guest:        guest@test.com / guest123456');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
