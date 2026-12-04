const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./Models/User');
const Event = require('./Models/EventDb');
const Booking = require('./Models/Booking');

dotenv.config();

const users = [
  { name: 'Admin User', email: 'admin@eventora.com', password: 'password123', role: 'admin' },
  { name: 'Demo User', email: 'user@eventora.com', password: 'password123', role: 'user' },
  { name: 'Shravani', email: 'shr@eventora.com', password: 'password123', role: 'user' },
  { name: 'Goraksh', email: 'goraksh@eventora.com', password: 'password123', role: 'user' },
  { name: 'Tasbiha', email: 'tas@eventora.com', password: 'password123', role: 'user' },
  { name: 'Yash', email: 'yash@eventora.com', password: 'password123', role: 'user' },
  { name: 'Saloni', email: 'sal@eventora.com', password: 'password123', role: 'user' },
  { name: 'Harry Styles', email: 'noharryonlystyles@eventora.com', password: 'password123', role: 'user' },
  { name: 'Joey Tibbiani', email: 'joey@eventora.com', password: 'password123', role: 'user' },
  { name: 'Hannah Montana', email: 'hannah@eventora.com', password: 'password123', role: 'user' },
];

const events = [
  {
    title: 'Tech Innovators Summit 2026',
    description: 'A gathering of top tech innovators and entrepreneurs discussing AI, Web3 and future tech.',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    location: 'Nagpur Convention Center',
    category: 'Technology',
    ticketPrice: 499,
    totalSeats: 100,
    availableSeats: 100,
    imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87'
  },
  {
    title: 'Nagpur Music Festival',
    description: 'Live music festival featuring local and national artists. Rock, pop and indie night.',
    date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    location: 'Kasturchand Park, Nagpur',
    category: 'Music',
    ticketPrice: 999,
    totalSeats: 200,
    availableSeats: 200,
    imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30'
  },
  {
    title: 'Startup Networking Meetup',
    description: 'Connect with investors and fellow founders. Pitch your ideas and get funded.',
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    location: 'MIHAN SEZ, Nagpur',
    category: 'Business',
    ticketPrice: 500,
    totalSeats: 50,
    availableSeats: 50,
    imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7'
  },
  {
    title: 'Modern Art Exhibition',
    description: 'Explore contemporary and modern art from underground artists across India.',
    date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    location: 'Art Gallery, Nagpur',
    category: 'Art',
    ticketPrice: 299,
    totalSeats: 80,
    availableSeats: 80,
    imageUrl: 'https://images.unsplash.com/photo-1577720643272-265f09367456'
  },
  {
    title: 'Health & Wellness Workshop',
    description: 'Yoga, meditation and wellness session with expert trainers.',
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    location: 'Futala Lake, Nagpur',
    category: 'Health',
    ticketPrice: 199,
    totalSeats: 60,
    availableSeats: 60,
    imageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b'
  },
  {
    title: 'Food Carnival 2026',
    description: 'Taste cuisines from all over Maharashtra. Street food, live cooking and more.',
    date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    location: 'Civil Lines, Nagpur',
    category: 'Food',
    ticketPrice: 149,
    totalSeats: 300,
    availableSeats: 300,
    imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1'
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connection open....');

    // Clear existing data
    await User.deleteMany();
    await Event.deleteMany();
    await Booking.deleteMany();
    console.log('Existing data cleared...');

    // Create users with hashed passwords
    const hashedUsers = await Promise.all(
      users.map(async (u) => {
        const hash = await bcrypt.hash(u.password, 10);
        return { ...u, password: hash, isVerified: true };
      })
    );
    const createdUsers = await User.insertMany(hashedUsers);
    console.log(`${createdUsers.length} users created`);

    const adminUser = createdUsers.find(u => u.role === 'admin');
    const normalUsers = createdUsers.filter(u => u.role === 'user');

    // Create events
    const eventsWithCreator = events.map(ev => ({ ...ev, createdBy: adminUser._id }));
    const createdEvents = await Event.insertMany(eventsWithCreator);
    console.log(`${createdEvents.length} events created`);

    // Create random bookings - same logic as video at 0:08 - Math.random()
    const bookings = [];
    normalUsers.forEach(user => {
      const randomEvents = createdEvents.sort(() => 0.5 - Math.random()).slice(0, 2); // 2 random events per user
      randomEvents.forEach(event => {
        bookings.push({
          userId: user._id,
          eventId: event._id,
          amount: event.ticketPrice,
          status: Math.random() > 0.5 ? 'confirmed' : 'pending',
          paymentStatus: Math.random() > 0.5 ? 'paid' : 'non_paid'
        });
      });
    });

    await Booking.insertMany(bookings);
    console.log(`${bookings.length} bookings created`);

    console.log('\nDatabase seeded successfully!');
    console.log('--------------------------------');
    console.log('Admin Email: admin@eventora.com');
    console.log('User Email: user@eventora.com');
    console.log('Password for all users: password123');
    console.log('--------------------------------');
    process.exit(0);

  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDB();