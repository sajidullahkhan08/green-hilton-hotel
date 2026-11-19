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

const localImage = (file, alt) => ({ url: `/media/${file}`, publicId: `local/${file}`, alt });

const rooms = [
  {
    name: 'Pine Ridge Double',
    type: 'room',
    roomNumber: '101',
    description:
      'A double room with a wide window onto the pines and the Swat side of the hill. Deep bedding, hot water, and breakfast before the road wakes up.',
    price: 14500,
    capacity: 2,
    amenities: ['Swat valley view', 'Breakfast included', 'Hot water', 'Heating', 'Free parking'],
    images: [localImage('room-pine.jpg', 'The Pine Ridge Double looking out to the pines')],
  },
  {
    name: 'Valley View Family Suite',
    type: 'room',
    roomNumber: '204',
    description:
      'Two connected rooms on the Swat side, with a sitting alcove, a wood stove for the cold months and room for a family of four. Tea is served on arrival.',
    price: 26500,
    capacity: 4,
    amenities: ['Valley view', 'Two rooms', 'Wood stove', 'Breakfast included', 'Heating', 'Room service'],
    images: [localImage('room-wood.jpg', 'The family suite, with warm wood panelling')],
  },
  {
    name: 'Cedar Balcony Room',
    type: 'room',
    roomNumber: '305',
    description:
      'A corner room with a private balcony above the courtyard. Morning light on two sides, a writing desk, and the Shangla hills in the distance.',
    price: 18500,
    capacity: 3,
    amenities: ['Private balcony', 'Courtyard view', 'Breakfast included', 'Heating', 'Hot water'],
    images: [localImage('room-sunrise.jpg', 'The balcony room with its window onto the hills')],
  },
  {
    name: 'Summit Studio',
    type: 'room',
    roomNumber: '401',
    description:
      'The smallest room and the highest one, at the top of the house. A firm bed, a drying rack for boots, and the first light on the mountains.',
    price: 11500,
    capacity: 2,
    amenities: ['Mountain view', 'Breakfast included', 'Heating', 'Hot water', 'Free parking'],
    images: [localImage('room-garden.jpg', 'The Summit Studio, bright and simple')],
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
  title: 'A hilltop house at the entrance to Shangla',
  paragraphs: [
    'Green Hilton Hotel stands at the top of the hill where the main road comes up into Shangla. To one side the Swat valley opens out; to the other, the hills and mountains of Shangla rise ridge behind ridge.',
    'It is a working house on the road: families break their journey here, wedding parties fill the hall, and guests stay for the mornings. The terrace faces both valleys. Breakfast arrives with the light.',
  ],
  principles: [
    { title: 'Two views', body: 'Every window chooses a side — the Swat valley on the west, the Shangla hills on the east.' },
    { title: 'Local', body: 'Produce from Shangla farms, staff from Shangla families, and work given to the masons and carpenters of the district.' },
    { title: 'Honest', body: 'One rate card, deposits verified by hand, and no surprise charges at check-out.' },
  ],
};

const contactContent = {
  address: 'Shangla Top, at the entrance to Shangla, beside the main road, Khyber Pakhtunkhwa, Pakistan',
  phone: '03481093662',
  email: 'reservations@greenhilton.pk',
  hours: 'Reception open 24 hours',
  coordinates: { latitude: 34.7685, longitude: 72.8381, elevation: '6,500 ft' },
};

const heroSlides = [
  {
    imageUrl: '/media/hero-house-snow.jpg',
    publicId: 'local/hero-house-snow.jpg',
    eyebrow: 'Shangla Top · beside the main road',
    title: '',
    subtitle:
      'At the entrance to Shangla, on top of the hill beside the main road. The Swat valley opens on one side; the Shangla hills rise on the other. Four rooms, a hall for five hundred, and a kitchen that cooks what the season gives.',
    caption: 'The house and the valley under snow.',
    order: 0,
    isActive: true,
  },
  {
    imageUrl: '/media/hero-terrace-night.jpg',
    publicId: 'local/hero-terrace-night.jpg',
    eyebrow: 'The terrace · after dark',
    title: '',
    subtitle: 'Lights along the terrace, pines above, and both valleys going quiet below the lawn.',
    caption: 'The terrace at nightfall.',
    order: 1,
    isActive: true,
  },
  {
    imageUrl: '/media/aerial-hilltop.jpg',
    publicId: 'local/aerial-hilltop.jpg',
    eyebrow: 'The hilltop · from above',
    title: '',
    subtitle: 'The main road climbs into Shangla and the house sits at the top of the hill beside it.',
    caption: 'The house, the road and the wooded ridge.',
    order: 2,
    isActive: true,
  },
  {
    imageUrl: '/media/hero-hilltop-green.jpg',
    publicId: 'local/hero-hilltop-green.jpg',
    eyebrow: 'Green season · Shangla',
    title: '',
    subtitle: 'In summer the slope turns green and the valley stays open all the way down to Swat.',
    caption: 'The house in the green season.',
    order: 3,
    isActive: true,
  },
];

const galleryItems = [
  { file: 'exterior-road.jpg', caption: 'The house from the main road', alt: 'Green Hilton Hotel seen from the main road below', category: 'exterior', order: 0 },
  { file: 'aerial-hilltop.jpg', caption: 'The hilltop from above', alt: 'Aerial view of the hotel on its hilltop beside the road', category: 'exterior', order: 1 },
  { file: 'hero-house-snow.jpg', caption: 'The house after snow', alt: 'The hotel and the valley under snow', category: 'exterior', order: 2 },
  { file: 'courtyard.jpg', caption: 'The courtyard', alt: 'The courtyard and the green window shutters', category: 'exterior', order: 3 },
  { file: 'terrace-valley.jpg', caption: 'The terrace above the valley', alt: 'The hotel terrace looking out over the valley', category: 'views', order: 4 },
  { file: 'terrace-chairs.jpg', caption: 'Chairs on the terrace', alt: 'Two chairs on the terrace facing the hills', category: 'views', order: 5 },
  { file: 'room-cream.jpg', caption: 'A double room', alt: 'A bright double room with a timber wardrobe', category: 'rooms', order: 6 },
  { file: 'room-window.jpg', caption: 'A window onto the garden', alt: 'Two chairs beside a window looking onto the lawn', category: 'rooms', order: 7 },
  { file: 'hall-tables.jpg', caption: 'The hall set for dinner', alt: 'The Ridge Hall with tables laid for dinner', category: 'hall', order: 8 },
  { file: 'buffet-terrace.jpg', caption: 'The buffet on the lawn', alt: 'A buffet set up on the lawn in the evening', category: 'restaurant', order: 9 },
];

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
      'A long hall at the top of the house with a full wall of windows onto the valley. Seats five hundred for dinner, or three hundred around a dance floor. Sound, lighting and a catering kitchen are part of the room.',
    price: 185000,
    capacity: 500,
    amenities: ['Valley view', 'Stage', 'Sound system', 'Lighting rig', 'Catering kitchen', 'Parking for 80 cars'],
    isAvailable: true,
    images: [
      localImage('hall-event.jpg', 'The Ridge Hall set for an event'),
      localImage('hall-checker.jpg', 'The hall floor set with tables'),
    ],
  });

  await MenuItem.create(menu.map((item, index) => ({ ...item, order: index })));

  await StaticContent.create([
    { page: 'about', content: aboutContent, updatedBy: owner._id },
    { page: 'contact', content: contactContent, updatedBy: owner._id },
  ]);

  await HeroSlide.create(heroSlides);

  await Gallery.create(
    galleryItems.map(({ file, ...item }) => ({
      ...item,
      imageUrl: `/media/${file}`,
      publicId: `local/${file}`,
    }))
  );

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

  console.log(`${createdRooms.length} rooms, 1 hall (${hall.name}), ${menu.length} menu items, ${heroSlides.length} hero slides, ${galleryItems.length} gallery plates, 3 inquiries, 2 bookings.`);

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
