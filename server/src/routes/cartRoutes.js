// File: server/src/routes/cartRoutes.js
const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/auth');


// Get cart
router.get('/', isAuthenticated, async (req, res) => {
    try {
        const user = await req.user.populate('cart.product');
        res.json({ success: true, data: user.cart });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Add to cart
router.post('/add', isAuthenticated, async (req, res) => {
    try {
        const { productId, quantity = 1, color, size } = req.body;
        
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ 
                success: false, 
                error: 'Product not found' 
            });
        }
        
        // Check stock
        if (product.stock < quantity) {
            return res.status(400).json({ 
                success: false, 
                error: 'Insufficient stock' 
            });
        }
        
        const user = req.user;
        
        // Check if product already in cart
        const existingItemIndex = user.cart.findIndex(
            item => item.product.toString() === productId && 
                   item.color === color && 
                   item.size === size
        );
        
        if (existingItemIndex > -1) {
            // Update quantity
            user.cart[existingItemIndex].quantity += quantity;
        } else {
            // Add new item
            user.cart.push({
                product: productId,
                quantity,
                color,
                size
            });
        }
        
        await user.save();
        
        res.json({ 
            success: true, 
            message: 'Added to cart',
            cartCount: user.cart.length 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Update cart item
router.put('/update/:itemId', isAuthenticated, async (req, res) => {
    try {
        const { quantity } = req.body;
        const user = req.user;
        
        const itemIndex = user.cart.findIndex(
            item => item._id.toString() === req.params.itemId
        );
        
        if (itemIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                error: 'Item not found in cart' 
            });
        }
        
        if (quantity < 1) {
            // Remove if quantity is 0 or less
            user.cart.splice(itemIndex, 1);
        } else {
            user.cart[itemIndex].quantity = quantity;
        }
        
        await user.save();
        
        res.json({ 
            success: true, 
            message: 'Cart updated' 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Remove from cart
router.delete('/remove/:itemId', isAuthenticated, async (req, res) => {
    try {
        const user = req.user;
        
        user.cart = user.cart.filter(
            item => item._id.toString() !== req.params.itemId
        );
        
        await user.save();
        
        res.json({ 
            success: true, 
            message: 'Item removed from cart' 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

// Clear cart
router.delete('/clear', isAuthenticated, async (req, res) => {
    try {
        req.user.cart = [];
        await req.user.save();
        
        res.json({ 
            success: true, 
            message: 'Cart cleared' 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

module.exports = router;