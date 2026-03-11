const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Room = require('./models/Room');
const MenuItem = require('./models/MenuItem');
const StaticContent = require('./models/StaticContent');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing
    await User.deleteMany({});
    await Room.deleteMany({});
    await MenuItem.deleteMany({});
    await StaticContent.deleteMany({});

    // Create Owner account
    const owner = await User.create({
      name: 'Sajiid Ullah Khan',
      email: 'sajiidullahkhan0348@gmail.com',
      phone: '03481093662',
      password: 'owner123456',
      role: 'owner',
    });
    console.log('✅ Owner created:', owner.email);

    // Create Manager
    const manager = await User.create({
      name: 'Hotel Manager',
      email: 'manager@greenhilton.com',
      phone: '03001234567',
      password: 'manager123456',
      role: 'manager',
    });
    console.log('✅ Manager created:', manager.email);

    // Create Receptionist
    const receptionist = await User.create({
      name: 'Front Desk',
      email: 'reception@greenhilton.com',
      phone: '03009876543',
      password: 'reception123456',
      role: 'receptionist',
    });
    console.log('✅ Receptionist created:', receptionist.email);

    // Create Guest
    const guest = await User.create({
      name: 'Test Guest',
      email: 'guest@test.com',
      phone: '03001112233',
      password: 'guest123456',
      role: 'guest',
    });
    console.log('✅ Guest created:', guest.email);

    // Create Rooms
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

    // Create Flats
    const flats = await Room.insertMany([
      {
        name: 'Luxury Mountain Flat',
        type: 'flat',
        description: 'Fully furnished 2-bedroom flat with kitchen, living room, and a large terrace overlooking the mountains.',
        price: 20000,
        capacity: 4,
        amenities: ['Full Kitchen', 'WiFi', 'TV', 'Washer', 'Parking', 'Terrace', 'Mountain View'],
        images: [{ url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', publicId: '' }],
      },
      {
        name: 'Cozy Studio Flat',
        type: 'flat',
        description: 'Modern studio flat with kitchenette, perfect for extended stays.',
        price: 12000,
        capacity: 2,
        amenities: ['Kitchenette', 'WiFi', 'TV', 'Hot Water', 'Parking'],
        images: [{ url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800', publicId: '' }],
      },
      {
        name: 'Premium Family Flat',
        type: 'flat',
        description: '3-bedroom flat ideal for large families. Complete with kitchen, dining area, and garden access.',
        price: 30000,
        capacity: 8,
        amenities: ['Full Kitchen', 'WiFi', 'TV', 'Garden', 'Parking', 'BBQ Area', '3 Bedrooms'],
        images: [{ url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', publicId: '' }],
      },
    ]);
    console.log(`✅ ${flats.length} flats created`);

    // Create Hall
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

    // Create Menu Items
    const menuItems = await MenuItem.insertMany([
      { name: 'Chicken Karahi', description: 'Traditional Peshawari karahi with fresh spices', price: 1200, category: 'main-course' },
      { name: 'Mutton Biryani', description: 'Aromatic basmati rice with tender mutton', price: 800, category: 'rice' },
      { name: 'Seekh Kebab', description: 'Minced meat kebabs grilled on charcoal', price: 600, category: 'bbq' },
      { name: 'Chicken Tikka', description: 'Marinated chicken pieces grilled to perfection', price: 700, category: 'bbq' },
      { name: 'Chapli Kebab', description: 'Famous Peshawari chapli kebabs', price: 500, category: 'appetizers' },
      { name: 'Dal Makhani', description: 'Creamy black lentils slow-cooked overnight', price: 400, category: 'main-course' },
      { name: 'Naan', description: 'Fresh tandoori naan bread', price: 50, category: 'main-course' },
      { name: 'Green Tea (Kahwa)', description: 'Traditional Pashtun green tea with cardamom', price: 150, category: 'beverages' },
      { name: 'Mango Lassi', description: 'Fresh mango yogurt drink', price: 200, category: 'beverages' },
      { name: 'Kheer', description: 'Traditional rice pudding with cardamom & nuts', price: 250, category: 'desserts' },
      { name: 'Gulab Jamun', description: 'Sweet milk dumplings in rose syrup', price: 200, category: 'desserts' },
      { name: 'Pulao', description: 'Fragrant Afghani-style rice with meat', price: 700, category: 'rice' },
    ]);
    console.log(`✅ ${menuItems.length} menu items created`);

    // Create Static Content
    await StaticContent.create({
      page: 'about',
      content: {
        title: 'About Green Hilton Hotel',
        body: 'Nestled in the breathtaking mountains of Shangla Top, KPK, Pakistan, Green Hilton Hotel offers a serene escape from the hustle and bustle of city life. Surrounded by lush green forests, crystal-clear streams, and panoramic mountain vistas, our hotel is the perfect destination for travelers seeking peace, adventure, and traditional Pashtun hospitality.\n\nEstablished with a vision to bring world-class hospitality to the beautiful Shangla region, we take pride in offering exceptional service while preserving the natural beauty that surrounds us.',
        mission: 'To provide world-class hospitality experiences that celebrate the natural beauty of Shangla while honoring our Pashtun traditions of warmth and generosity.',
        features: [
          'Luxurious rooms & flats with mountain views',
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

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n--- Login Credentials ---');
    console.log('Owner:        sajiidullahkhan0348@gmail.com / owner123456');
    console.log('Manager:      manager@greenhilton.com / manager123456');
    console.log('Receptionist: reception@greenhilton.com / reception123456');
    console.log('Guest:        guest@test.com / guest123456');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
