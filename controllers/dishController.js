const Dish = require('../models/Dish');

// @desc    Get all dishes (with filters)
// @route   GET /api/dishes
exports.getDishes = async (req, res) => {
  try {
    const { type, category, maxPrice, featured, search } = req.query;
    const query = { isAvailable: true };

    if (type)      query.type = type;
    if (category)  query.category = category;
    if (featured)  query.isFeatured = true;
    if (maxPrice)  query.price = { $lte: Number(maxPrice) };
    if (search)    query.name = { $regex: search, $options: 'i' };

    const dishes = await Dish.find(query).sort({ isFeatured: -1, createdAt: -1 });
    res.json({ success: true, count: dishes.length, dishes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Get single dish
// @route   GET /api/dishes/:id
exports.getDish = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);
    if (!dish) return res.status(404).json({ success: false, message: 'Dish not found' });
    res.json({ success: true, dish });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Create dish (admin)
// @route   POST /api/dishes
exports.createDish = async (req, res) => {
  try {
    const dish = await Dish.create(req.body);
    res.status(201).json({ success: true, dish });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Update dish (admin)
// @route   PUT /api/dishes/:id
exports.updateDish = async (req, res) => {
  try {
    const dish = await Dish.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!dish) return res.status(404).json({ success: false, message: 'Dish not found' });
    res.json({ success: true, dish });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Delete dish (admin)
// @route   DELETE /api/dishes/:id
exports.deleteDish = async (req, res) => {
  try {
    const dish = await Dish.findByIdAndDelete(req.params.id);
    if (!dish) return res.status(404).json({ success: false, message: 'Dish not found' });
    res.json({ success: true, message: 'Dish deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};