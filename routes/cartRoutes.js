const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get cart
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('cart.dish');
    res.json({ success: true, cart: user.cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @desc    Add to cart
router.post('/add', protect, async (req, res) => {
  try {
    const { dishId, quantity = 1 } = req.body;
    const user = await User.findById(req.user._id);
    const existing = user.cart.find(i => i.dish.toString() === dishId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      user.cart.push({ dish: dishId, quantity });
    }
    await user.save();
    res.json({ success: true, message: 'Added to cart', cart: user.cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @desc    Update cart quantity
router.put('/update', protect, async (req, res) => {
  try {
    const { dishId, quantity } = req.body;
    const user = await User.findById(req.user._id);
    const item = user.cart.find(i => i.dish.toString() === dishId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not in cart' });
    if (quantity <= 0) {
      user.cart = user.cart.filter(i => i.dish.toString() !== dishId);
    } else {
      item.quantity = quantity;
    }
    await user.save();
    res.json({ success: true, cart: user.cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @desc    Clear cart
router.delete('/clear', protect, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { cart: [] });
    res.json({ success: true, message: 'Cart cleared' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;