const User = require('../Models/User');
const bcrypt = require('bcryptjs');
const Otp = require('../Models/Otp');
const jwt = require('jsonwebtoken');
const { sendOtpEmail } = require('../utils/Email.js');

const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

//Register User
const registerUser = async (req, res) => {

    try {
        const { name, email, password } = req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: 'User already exists' });
        }

        // Create new user
        const user = await User.create({ name, email, password, role: 'user', isVerified: false });
        user.password = await bcrypt.hash(password, 10); // Hash the password before saving
        await user.save();

        //Generate OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate a 6-digit OTP 
        console.log(`Generated OTP for ${email}: ${otp}`);
        await Otp.create({ email, otp, action: 'account_verification' })      //save otp
        await sendOtpEmail(email, otp, 'account_verification');             //send otp to user email

        res.status(201).json({
            message: 'User registered successfully',
            email: user.email
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error registering user' });
    }
};

//Login User
const loginUser = async (req, res) => {

    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(403).json({ message: 'Invalid credentials. Please Sign Up first' });
        }

        // Check if the password is correct
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(403).json({ message: 'Invalid credentials' });
        }

        if (!user.isVerified && user.role === 'user') {
            const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate a 6-digit OTP
            await Otp.deleteMany({ email, action: 'account_verification' }); // Delete any existing OTPs for this email
            await Otp.create({ email, otp, action: 'account_verification' })      //save otp
            await sendOtpEmail(email, otp, 'account_verification');             //send otp to user email
            return res.status(403).json({ message: 'Account not verified. A new OTP has been sent to your email.' });
        }

        res.status(200)
            .json({
                message: "Login successful",
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id, user.role)
            });

    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error registering user' });
    }
}

//Verify OTP
const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const otpRecord = await Otp.findOne({ email, otp, action: 'account_verification' });

        if (!otpRecord) {
            return res.status(400).json({ message: 'Invalid or Expired OTP' });
        }
        const user = await User.findOneAndUpdate({ email }, { isVerified: true });
        await Otp.deleteMany({ email, action: 'account_verification' }); // Delete the OTP after successful verification

        res.status(200).json({
            message: 'Account verified successfully. You can log in now.',
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.role)
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: 'Error verifying OTP' });
    }
}

module.exports = {
    registerUser, loginUser, verifyOtp
};