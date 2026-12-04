const jwt = require('jsonwebtoken');
const User = require('../Models/User');

//User Authentication Middleware
const protect = async (req, res, next) => {
    let token = req.headers.authorization;
    if(token && token.startsWith('Bearer')){
        try {
            token = token.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');  // Exclude password from the user object
            if(!req.user) {
                return res.status(401).json({ message: 'User not found' });
            }
            next();
        }
        catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Unauthorized, JWT token is wrong or expired.' });
        }
    }
    else {
            return res.status(403).json({ message: 'Unauthorized, JWT token is required.' });
        }
}

//Admin middleware
const admin = (req, res, next) => {
    if(req.user && req.user.role === 'admin') {
        next();
    }
    else {
        return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
}

module.exports = { protect, admin };