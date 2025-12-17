// File: server/src/app.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const session = require('express-session');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('../client/public'));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'alaya-sport-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 24 // 24 hours
    }
}));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/alaya-sport', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Import routes
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Use routes
app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// Serve frontend views
app.set('view engine', 'ejs');
app.set('views', '../client/views');

// Frontend routes
app.get('/', (req, res) => {
    res.render('pages/home', { user: req.session.user });
});

app.get('/products', (req, res) => {
    res.render('pages/products', { user: req.session.user });
});

app.get('/product/:id', (req, res) => {
    res.render('pages/product-detail', { 
        user: req.session.user, 
        productId: req.params.id 
    });
});

// ... other frontend routes

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});