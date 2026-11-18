/**
 * Local development seed.
 * Refuses to run against production unless FORCE_SEED=1 is explicitly set.
 * Run: npm run seed
 */
const { assertValidEnv, env } = require('./config/env');
const connectDB = require('./config/db');
const mongoose = require('mongoose');

const User = require('./models/User');
const Room = require('./models/Room');
const Booking = require('./models/Booking');
const Inquiry = require('./models/Inquiry');
const Gallery = require('./models/Gallery');
const HeroSlide = require('./models/HeroSlide');
const MenuItem = require('./models/MenuItem');
const StaticContent = require('./models/StaticContent');
const { generateBookingCode } = require('./utils/bookingCode');
const { buildQuote, toUtcDay } = require('./utils/pricing');

const DEMO_PASSWORDS = {
  owner: process.env.SEED_OWNER_PASSWORD || 'OwnerDemo!2026',
  manager: process.env.SEED_MANAGER_PASSWORD || 'ManagerDemo!2026',
  receptionist: process.env.SEED_STAFF_PASSWORD || 'FrontDeskDemo!2026',
  guest: process.env.SEED_GUEST_PASSWORD || 'GuestDemo!2026',
};

const daysFromNow = (days) => {
  const date = toUtcDay(new Date());
  date.setUTCDate(date.getUTCDate() + days);
  return date;
};

const rooms = [
  {
    name: 'Pine Ridge Double',
    type: 'room',
    roomNumber: '101',
    description:
      'A quiet double room on the pine side of the house, with a deep window seat, wool blankets and a view through deodar branches toward the ridge. Breakfast is included.',
    price: 14500,
    capacity: 2,
    amenities: ['Mountain view', 'Breakfast included', 'Hot water', 'Heating', 'Free parking'],
    images: [],
  },
  {
    name: 'Valley View Family Suite',
    type: 'room',
    roomNumber: '204',
    description:
      'Two connected rooms facing the Swat valley, with a sitting alcove, a wood stove for the cold months and space for a family of four. Tea is served on arrival.',
    price: 26500,
    capacity: 4,
    amenities: ['Valley view', 'Two rooms', 'Wood stove', 'Breakfast included', 'Heating', 'Room service'],
    images: [],
  },
  {
    name: 'Cedar Balcony Room',
    type: 'room',
    roomNumber: '305',
    description:
      'A corner room with a private balcony above the garden. Morning light on three sides, a writing desk, and the sound of the stream below the terrace.',
    price: 18500,
    capacity: 3,
    amenities: ['Private balcony', 'Garden view', 'Breakfast included', 'Heating', 'Hot water'],
    images: [],
  },
  {
    name: 'Summit Studio',
    type: 'room',
    roomNumber: '401',
    description:
      'The smallest room and the highest one. Built for two travellers who want a base for the trails: a firm bed, a drying rack for boots, and the best sunrise in the building.',
    price: 11500,
    capacity: 2,
    amenities: ['Sunrise view', 'Trail access', 'Heating', 'Hot water', 'Free parking'],
    images: [],
  },
];

const menu = [
  { name: 'Kabuli Pulao', category: 'rice', price: 1450, description: 'Lamb, caramelised carrot, raisin, long-grain rice.', isSignature: true },
  { name: 'Chapli Kebab', category: 'bbq', price: 950, description: 'Peshawari-style minced beef kebab, tomato, coriander.', isSignature: true },
  { name: 'Namkeen Roast', category: 'bbq', price: 1850, description: 'Slow-roasted lamb leg with rock salt and black pepper.' },
  { name: 'Charsi Tikka', category: 'bbq', price: 1250, description: 'Chicken tikka finished over charcoal.' },
  { name: 'Shinwari Karahi', category: 'main-course', price: 2200, description: 'Tomato-forward lamb karahi, green chilli, ginger.', isSignature: true },
  { name: 'Palak Paneer', category: 'main-course', price: 850, description: 'Spinach with house paneer and garlic.' },
  { name: 'Daal Maash', category: 'main-course', price: 650, description: 'Slow-cooked white lentils, cumin, fried onion.' },
  { name: 'Chapli Burger', category: 'main-course', price: 1100, description: 'House kebab, naan bun, mint chutney, pickled onion.' },
  { name: 'Mash Dal Soup', category: 'appetizers', price: 480, description: 'Lentil soup with lemon and black pepper.' },
  { name: 'Pakora Basket', category: 'appetizers', price: 550, description: 'Seasonal vegetable fritters with tamarind chutney.' },
  { name: 'Kheer', category: 'desserts', price: 450, description: 'Rice pudding, cardamom, pistachio.' },
  { name: 'Qahwa', category: 'beverages', price: 250, description: 'Green tea with cardamom and saffron.', isSignature: true },
  { name: 'Peshawari Kahwa', category: 'beverages', price: 300, description: 'Black tea, green cardamom, almonds.' },
  { name: 'Fresh Lime', category: 'beverages', price: 220, description: 'Lime, soda, mint.' },
];

const aboutContent = {
  eyebrow: 'The property',
  title: 'A mountain house at Shangla Top',
  paragraphs: [
    'Green Hilton Hotel sits where the Karakoram foothills soften into pine forest — six thousand five hundred feet above the sea, with the Swat valley falling away below.',
    'The building was raised by local masons in dressed stone. Rooms face the ridgeline; the wedding hall opens to the same view. Breakfast is served when the light arrives.',
  ],
  principles: [
    { title: 'Quiet', body: 'No piped music in the corridors. No screens in the dining room. The mountain is the programme.' },
    { title: 'Local', body: 'Produce from Shangla farms, staff from Shangla families, cedar and stone from the surrounding slopes.' },
    { title: 'Honest', body: 'One rate card, deposits verified by hand, and no surprise charges at check-out.' },
  ],
};

const contactContent = {
  address: 'Shangla Top, Shangla, Khyber Pakhtunkhwa, Pakistan',
  phone: '03481093662',
  email: 'reservations@greenhilton.pk',
  hours: 'Reception open 24 hours',
  coordinates: { latitude: 34.7685, longitude: 72.8381, elevation: '6,500 ft' },
};

const wipe = async () => {
  await Promise.all([
    Booking.deleteMany({}),
    Inquiry.deleteMany({}),
    Gallery.deleteMany({}),
    HeroSlide.deleteMany({}),
    MenuItem.deleteMany({}),
    Room.deleteMany({}),
    StaticContent.deleteMany({}),
    User.deleteMany({}),
  ]);
};

const seedDatabase = async () => {
  console.log('Clearing demo collections…');
  await wipe();

  const [owner, manager, receptionist, guest] = await User.create([
    { name: 'Owner', email: 'owner@greenhilton.pk', phone: '03001234567', password: DEMO_PASSWORDS.owner, role: 'owner' },
    { name: 'Hotel Manager', email: 'manager@greenhilton.pk', phone: '03001234568', password: DEMO_PASSWORDS.manager, role: 'manager' },
    { name: 'Front Desk', email: 'reception@greenhilton.pk', phone: '03001234569', password: DEMO_PASSWORDS.receptionist, role: 'receptionist' },
    { name: 'Demo Guest', email: 'guest@greenhilton.pk', phone: '03001234570', password: DEMO_PASSWORDS.guest, role: 'guest' },
  ]);

  const createdRooms = await Room.create(rooms);
  const hall = await Room.create({
    name: 'The Ridge Hall',
    type: 'hall',
    description:
      'A long stone hall with a north-facing glass wall onto the ridge. Seats five hundred for dinner, or three hundred around a dance floor. Sound, lighting and a catering kitchen are part of the room.',
    price: 185000,
    capacity: 500,
    amenities: ['Ridge view', 'Stage', 'Sound system', 'Lighting rig', 'Catering kitchen', 'Parking for 80 cars'],
    isAvailable: true,
    images: [],
  });

  await MenuItem.create(menu.map((item, index) => ({ ...item, order: index })));

  await StaticContent.create([
    { page: 'about', content: aboutContent, updatedBy: owner._id },
    { page: 'contact', content: contactContent, updatedBy: owner._id },
  ]);

  await Inquiry.create([
    {
      user: guest._id,
      name: 'Demo Guest',
      email: 'guest@greenhilton.pk',
      phone: '03001234570',
      serviceType: 'hall',
      message: 'We are planning a mehndi for around 250 guests in late spring. Could you share hall availability and catering options?',
      eventDate: daysFromNow(75),
      guestCount: 250,
      status: 'new',
    },
    {
      name: 'Ayesha Rahman',
      email: 'ayesha@example.com',
      phone: '03339876543',
      serviceType: 'restaurant',
      message: 'Do you serve breakfast to non-residents on weekends? We are a group of six passing through Shangla.',
      status: 'in-progress',
      staffNotes: 'Call back Thursday.',
    },
    {
      name: 'Bilal Khan',
      email: 'bilal@example.com',
      phone: '03451112233',
      serviceType: 'general',
      message: 'What is the road condition from Besham in December? We are travelling with children.',
      status: 'resolved',
      staffResponse: 'The road is metalled and cleared daily in winter. Snow chains are only needed after heavy snowfall. We can arrange a driver from Besham.',
      respondedAt: new Date(),
      respondedBy: manager._id,
    },
  ]);

  const firstRoom = createdRooms[0];
  const checkIn = daysFromNow(12);
  const checkOut = daysFromNow(14);
  const quote = buildQuote({ serviceType: 'room', price: firstRoom.price, checkIn, checkOut });

  await Booking.create({
    code: generateBookingCode(),
    user: guest._id,
    room: firstRoom._id,
    serviceType: 'room',
    checkIn,
    checkOut,
    guests: 2,
    guestName: guest.name,
    guestEmail: guest.email,
    guestPhone: guest.phone,
    status: 'Confirmed',
    confirmedAt: new Date(),
    ...quote,
  });

  const secondRoom = createdRooms[1];
  const pendingIn = daysFromNow(30);
  const pendingOut = daysFromNow(33);
  await Booking.create({
    code: generateBookingCode(),
    room: secondRoom._id,
    serviceType: 'room',
    checkIn: pendingIn,
    checkOut: pendingOut,
    guests: 3,
    guestName: 'Hamza Ali',
    guestEmail: 'hamza@example.com',
    guestPhone: '03007778889',
    status: 'Pending Confirmation',
    ...buildQuote({ serviceType: 'room', price: secondRoom.price, checkIn: pendingIn, checkOut: pendingOut }),
  });

  console.log(`${createdRooms.length} rooms, 1 hall (${hall.name}), ${menu.length} menu items, 3 inquiries, 2 bookings.`);

  return { rooms: createdRooms.length, menu: menu.length, ownerId: owner._id };
};

const run = async () => {
  assertValidEnv();

  if (env.isProduction && process.env.FORCE_SEED !== '1') {
    throw new Error('Refusing to seed a production database. Set FORCE_SEED=1 only if you mean it.');
  }

  await connectDB(env.mongoUri);
  await seedDatabase();

  console.log('\nSeed complete.');
  console.log('──────────────────────────────────────────');
  console.log('Local demo accounts (change before deploying):');
  console.log(`  Owner        owner@greenhilton.pk        ${DEMO_PASSWORDS.owner}`);
  console.log(`  Manager      manager@greenhilton.pk      ${DEMO_PASSWORDS.manager}`);
  console.log(`  Reception    reception@greenhilton.pk    ${DEMO_PASSWORDS.receptionist}`);
  console.log(`  Guest        guest@greenhilton.pk        ${DEMO_PASSWORDS.guest}`);
  console.log('──────────────────────────────────────────');
};

module.exports = { seedDatabase, DEMO_PASSWORDS };

if (require.main === module) {
  run()
    .then(async () => {
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async (error) => {
      console.error('Seed failed:', error.message);
      await mongoose.disconnect().catch(() => {});
      process.exit(1);
    });
}
