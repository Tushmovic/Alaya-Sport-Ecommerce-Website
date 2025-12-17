// File: server/src/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const { isAdmin } = require('../middleware/auth');

// GET all products with filtering
router.get('/', async (req, res) => {
    try {
        const { 
            category, 
            brand, 
            minPrice, 
            maxPrice, 
            sort, 
            page = 1, 
            limit = 12,
            search 
        } = req.query;

        const query = {};
        
        // Build query based on filters
        if (category) query.category = category;
        if (brand) query.brand = brand;
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }
        
        // Text search
        if (search) {
            query.$text = { $search: search };
        }

        // Sorting
        let sortOption = {};
        switch(sort) {
            case 'price-low':
                sortOption = { price: 1 };
                break;
            case 'price-high':
                sortOption = { price: -1 };
                break;
            case 'newest':
                sortOption = { createdAt: -1 };
                break;
            case 'popular':
                sortOption = { averageRating: -1 };
                break;
            default:
                sortOption = { createdAt: -1 };
        }

        const skip = (page - 1) * limit;
        
        const products = await Product.find(query)
            .sort(sortOption)
            .skip(skip)
            .limit(Number(limit))
            .select('-__v');
        
        const total = await Product.countDocuments(query);
        
        res.json({
            success: true,
            data: products,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// GET single product
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('ratings.user', 'name email')
            .select('-__v');
        
        if (!product) {
            return res.status(404).json({ 
                success: false, 
                error: 'Product not found' 
            });
        }
        
        res.json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// GET featured products
router.get('/featured/products', async (req, res) => {
    try {
        const featuredProducts = await Product.find({ featured: true })
            .limit(8)
            .select('name price images brand averageRating');
        
        res.json({ success: true, data: featuredProducts });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Admin routes - Create, Update, Delete
router.post('/', isAdmin, async (req, res) => {
    try {
        // Generate slug from name
        const slug = req.body.name
            .toLowerCase()
            .replace(/[^\w\s]/gi, '')
            .replace(/\s+/g, '-');
        
        const product = new Product({
            ...req.body,
            slug
        });
        
        await product.save();
        
        res.status(201).json({ 
            success: true, 
            data: product 
        });
    } catch (error) {
        res.status(400).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// ... other routes for update, delete, etc.

module.exports = router;