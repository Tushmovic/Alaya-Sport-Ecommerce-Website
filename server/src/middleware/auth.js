// File: server/src/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Check if user is authenticated
const isAuthenticated = async (req, res, next) => {
    try {
        // Check session
        if (req.session.userId) {
            const user = await User.findById(req.session.userId);
            if (!user) {
                return res.status(401).json({ 
                    success: false, 
                    error: 'User not found' 
                });
            }
            req.user = user;
            return next();
        }
        
        // Check JWT token (for API calls)
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ 
                success: false, 
                error: 'Authentication required' 
            });
        }
        
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);
        
        if (!user) {
            return res.status(401).json({ 
                success: false, 
                error: 'User not found' 
            });
        }
        
        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ 
            success: false, 
            error: 'Authentication failed' 
        });
    }
};

// Check if user is admin
const isAdmin = async (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ 
            success: false, 
            error: 'Admin access required' 
        });
    }
    next();
};

module.exports = { isAuthenticated, isAdmin };