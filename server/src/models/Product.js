// File: server/src/models/Product.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    comparePrice: {
        type: Number,
        min: 0
    },
    category: {
        type: String,
        required: true,
        enum: ['gym-wears', 'sport-wears', 'club-jerseys', 'football-kits', 
               'basketball-kits', 'volleyball-kits', 'handball-kits', 'accessories']
    },
    brand: {
        type: String,
        required: true,
        enum: ['Nike', 'Adidas', 'Puma', 'Reebok', 'Jordan', 'Kawasaki', 'Under Armour', 'Other']
    },
    images: [{
        url: String,
        alt: String
    }],
    colors: [{
        name: String,
        code: String,
        inStock: Boolean
    }],
    sizes: [{
        size: String,
        inStock: Boolean
    }],
    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    featured: {
        type: Boolean,
        default: false
    },
    tags: [String],
    ratings: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        rating: {
            type: Number,
            min: 1,
            max: 5
        },
        comment: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    totalReviews: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Create text index for search
productSchema.index({ name: 'text', description: 'text', brand: 'text' });

module.exports = mongoose.model('Product', productSchema);