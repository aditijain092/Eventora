const Booking = require('../Models/Booking');
const Otp = require('../Models/Otp');
const Event = require('../Models/EventDb');
const { sendOtpEmail, sendBookingEmail } = require('../utils/Email');

const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

const createBooking = async (req, res) => {
    const { eventId, otp } = req.body;
    const userEmail = req.user.email;
    const userId = req.user._id;

    const otpRecord = await Otp.findOne({ email: userEmail, otp, action: 'event_booking' })
    if (!otpRecord) {
        return res.status(400).json({ error: 'Invalid or expired' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
        return res.status(404).json({ error: 'Event not found' })
    }

    if (event.totalSeats <= 0) {
        return res.status(400).json({ error: 'No seats available' })
    }

    const existingBooking = await Booking.findOne({ userId, eventId })
    if(existingBooking){
        return res.status(400).json({error: 'You have already booked this event'})
    }

    const booking = await Booking.create({
        userId: req.user._id,
        eventId,
        status: 'pending',
        paymentStatus: 'non_paid',
        amount: event.ticketPrice
    });

    await Otp.deleteMany({ email: userEmail, action: 'event_booking' });
    res.status(201).json({message: 'Booking created. Plaese check your email for confirmation.', booking})
};

const sendBookingOTP = async (req, res) => {
    const otp = generateOtp();
    try {
        const { eventId } = req.body;
        const userEmail = req.user.email;
        const userId = req.user._id;

        if (!eventId) {
            return res.status(400).json({ message: "event id is required" })
        }

        //Check event exists
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: "Event not found" })
        }

        //Delete any old OTP for this user and event
        await Otp.deleteMany({ email: userEmail, eventId });

        //Create new old Otp for this user and event
        const newOtp = await Otp.create({
            email: userEmail,
            userId: userId,
            eventId: eventId,
            otp: otp,
            action: 'event_booking'
        });
        await sendOtpEmail(userEmail, otp, 'event_booking');
        res.status(200).json({ message: 'OTP sent to mail' })
    } catch (error) {
        return res.status(500).json({ message: "Error sending OTP", error: error.message })
    }
};

const confirmBooking = async (req, res) => {
    const paymentStatus = req.body.paymentStatus;
    if(!['paid', 'non_paid'].includes(paymentStatus)){
        return res.status(400).json({ message: 'Invalid payment status'})
    }
    const booking = await Booking.findById(req.params.id).populate('eventId');
    if(!booking){
        return res.status(404).json({ message: 'Booking not found' });
    }
    if(booking.status === 'confirmed'){
        return res.status(404).json({ message: 'Booking is already confirmed' });
    }
    const event = await Event.findById(booking.eventId._id);
    if(event.totalSeats <= 0){
        return res.status(400).json({ message: 'No seats available' });
    }

    booking.status = 'confirmed';
    booking.paymentStatus = paymentStatus;  //paid or non_paid from body
    await booking.save();

    event.totalSeats -= 1; //(a-=1 or a=a-1)
    await event.save()

    //when admin confirms
    await sendBookingEmail(req.user.email, event.title, booking._id);

    res.json({message: 'Booking confirmed'})
}

const getMyBooking = async(req, res) =>{
    const bookings = await Booking.find({userId: req.user._id}).populate('eventId');
    res.json(bookings);
}

const getAllBookings = async(req, res) =>{
    try{
        const bookings = await Booking.find()
        .populate('userId', 'name email')
        .populate('eventId', 'title date location')
        .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching bookings', error: err.message });
    }
}

const cancelBooking = async(req, res) =>{
    const booking = await Booking.findById(req.params.id);
    if(!booking){
        return res.status(404).json({ message: 'Booking not found' });  
    }

    if(booking.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: 'Unautorized User' });
    }

    if(booking.status === 'confirmed'){
        const event = await Event.findById(booking.eventId._id);
        event.totalSeats += 1;
        await event.save();
    }
    await booking.deleteOne();
    res.json({message: 'Booking cancelled'})
}


module.exports = { createBooking, sendBookingOTP, confirmBooking, getMyBooking, getAllBookings, cancelBooking };