const image = (file, alt) => ({ url: `/media/${file}`, publicId: '', alt });
const plate = (file, caption, alt, category, order) => ({
  _id: `local-${file}`,
  imageUrl: `/media/${file}`,
  publicId: `local/${file}`,
  caption,
  alt,
  category,
  order,
});

export const HERO_FALLBACK = {
  imageUrl: '/media/hero-house-snow.jpg',
  eyebrow: 'Shangla Top · Khyber Pakhtunkhwa',
  subtitle:
    'At the entrance to Shangla, on top of the hill beside the main road. The Swat valley opens on one side; the Shangla hills rise on the other. Four rooms, a hall for five hundred, and a kitchen that cooks what the season gives.',
  caption: 'The house at the top of the hill, between the Swat valley and the Shangla ridgeline.',
};

export const ROOMS_FALLBACK = [
  {
    _id: 'local-pine-ridge',
    name: 'Pine Ridge Double',
    type: 'room',
    roomNumber: '101',
    description:
      'A double room with a wide window onto the pines and the Swat side of the hill. Deep bedding, hot water, and breakfast before the road wakes up.',
    price: 14500,
    capacity: 2,
    amenities: ['Swat valley view', 'Breakfast included', 'Hot water', 'Heating', 'Free parking'],
    images: [image('room-pine.jpg', 'The Pine Ridge Double looking out to the pines')],
  },
  {
    _id: 'local-valley-suite',
    name: 'Valley View Family Suite',
    type: 'room',
    roomNumber: '204',
    description:
      'Two connected rooms on the Swat side, with a sitting alcove, a wood stove for the cold months and room for a family of four.',
    price: 26500,
    capacity: 4,
    amenities: ['Valley view', 'Two rooms', 'Wood stove', 'Breakfast included', 'Heating', 'Room service'],
    images: [image('room-wood.jpg', 'The family suite, with warm wood panelling')],
  },
  {
    _id: 'local-cedar-balcony',
    name: 'Cedar Balcony Room',
    type: 'room',
    roomNumber: '305',
    description:
      'A corner room with a private balcony above the courtyard. Morning light on two sides, a writing desk, and the Shangla hills in the distance.',
    price: 18500,
    capacity: 3,
    amenities: ['Private balcony', 'Courtyard view', 'Breakfast included', 'Heating', 'Hot water'],
    images: [image('room-sunrise.jpg', 'The balcony room with its window onto the hills')],
  },
  {
    _id: 'local-summit-studio',
    name: 'Summit Studio',
    type: 'room',
    roomNumber: '401',
    description:
      'The smallest room and the highest one, at the top of the house. A firm bed, a drying rack for boots, and the first light on the mountains.',
    price: 11500,
    capacity: 2,
    amenities: ['Mountain view', 'Breakfast included', 'Heating', 'Hot water', 'Free parking'],
    images: [image('room-garden.jpg', 'The Summit Studio, bright and simple')],
  },
];

export const HALL_FALLBACK = {
  _id: 'local-ridge-hall',
  name: 'The Ridge Hall',
  type: 'hall',
  description:
    'A long hall at the top of the house with a full wall of windows onto the valley. Seats five hundred for dinner, or three hundred around a dance floor. Sound, lighting and a catering kitchen are part of the room.',
  price: 185000,
  capacity: 500,
  amenities: ['Valley view', 'Stage', 'Sound system', 'Lighting rig', 'Catering kitchen', 'Parking for 80 cars'],
  images: [
    image('hall-event.jpg', 'The Ridge Hall set for an event'),
    image('hall-checker.jpg', 'The hall floor set with tables'),
  ],
};

export const MENU_FALLBACK = [
  { _id: 'local-kabuli', name: 'Kabuli Pulao', category: 'rice', price: 1450, description: 'Lamb, caramelised carrot, raisin, long-grain rice.', isSignature: true, order: 0 },
  { _id: 'local-chapli', name: 'Chapli Kebab', category: 'bbq', price: 950, description: 'Peshawari-style minced beef kebab, tomato, coriander.', isSignature: true, order: 1 },
  { _id: 'local-karahi', name: 'Shinwari Karahi', category: 'main-course', price: 2200, description: 'Tomato-forward lamb karahi, green chilli, ginger.', isSignature: true, order: 2 },
  { _id: 'local-namkeen', name: 'Namkeen Roast', category: 'bbq', price: 1850, description: 'Slow-roasted lamb leg with rock salt and black pepper.', order: 3 },
  { _id: 'local-palak', name: 'Palak Paneer', category: 'main-course', price: 850, description: 'Spinach with house paneer and garlic.', order: 4 },
  { _id: 'local-daal', name: 'Daal Maash', category: 'main-course', price: 650, description: 'Slow-cooked white lentils, cumin, fried onion.', order: 5 },
  { _id: 'local-kheer', name: 'Kheer', category: 'desserts', price: 450, description: 'Rice pudding, cardamom, pistachio.', order: 6 },
  { _id: 'local-qahwa', name: 'Qahwa', category: 'beverages', price: 250, description: 'Green tea with cardamom and saffron.', isSignature: true, order: 7 },
];

export const GALLERY_FALLBACK = [
  plate('exterior-road.jpg', 'The house from the main road', 'Green Hilton Hotel seen from the main road below', 'exterior', 0),
  plate('aerial-hilltop.jpg', 'The hilltop from above', 'Aerial view of the hotel on its hilltop', 'exterior', 1),
  plate('hero-house-snow.jpg', 'The house after snow', 'The hotel and the valley under snow', 'exterior', 2),
  plate('courtyard.jpg', 'The courtyard', 'The courtyard and the green window shutters', 'exterior', 3),
  plate('terrace-valley.jpg', 'The terrace above the valley', 'The hotel terrace looking out over the valley', 'views', 4),
  plate('terrace-chairs.jpg', 'Chairs on the terrace', 'Two chairs on the terrace facing the hills', 'views', 5),
  plate('room-cream.jpg', 'A double room', 'A bright double room with a timber wardrobe', 'rooms', 6),
  plate('room-window.jpg', 'A window onto the garden', 'Two chairs beside a window looking onto the lawn', 'rooms', 7),
  plate('hall-tables.jpg', 'The hall set for dinner', 'The Ridge Hall with tables laid for dinner', 'hall', 8),
  plate('buffet-terrace.jpg', 'The buffet on the lawn', 'A buffet set up on the lawn in the evening', 'restaurant', 9),
];

export const ABOUT_FALLBACK = {
  eyebrow: 'The property',
  title: 'A hilltop house at the entrance to Shangla',
  paragraphs: [
    'Green Hilton Hotel stands at the top of the hill where the main road comes up into Shangla. To one side the Swat valley opens out; to the other, the hills and mountains of Shangla rise ridge behind ridge.',
    'It is a working house on the road: families break their journey here, wedding parties fill the hall, and guests stay for the mornings. The terrace faces both valleys. Breakfast arrives with the light.',
  ],
  principles: [
    {
      title: 'Two views',
      body: 'Every window chooses a side — the Swat valley on the west, the Shangla hills on the east.',
    },
    {
      title: 'Local',
      body: 'Produce from Shangla farms, staff from Shangla families, and work given to the masons and carpenters of the district.',
    },
    {
      title: 'Honest',
      body: 'One rate card, deposits verified by hand, and no surprise charges at check-out.',
    },
  ],
};

export const CONTACT_FALLBACK = {
  address: 'Shangla Top, at the entrance to Shangla, beside the main road, Khyber Pakhtunkhwa, Pakistan',
  phone: '03481093662',
  email: 'reservations@greenhilton.pk',
  hours: 'Reception open 24 hours',
  coordinates: { latitude: 34.7685, longitude: 72.8381, elevation: '6,500 ft' },
};
