const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/Auth');
const eventRoutes = require('./routes/EventRouter');
const bookingRoutes = require('./routes/BookingRouter');

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

//Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

//Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(()=>{
    console.log(`Connected to MongoDB`);
})
.catch((err)=>{
    console.log('Error connecting to MongoDB', err);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});