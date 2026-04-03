// ============================================================
//  SAFFRON FEAST — MENU CONTROLLER
//  controllers/menuController.js
// ============================================================

// Static menu data (move to DB / CMS for production)
const menuItems = [
  { id:1,  name:"Paneer Makhani",     desc:"Creamy tomato curry with soft paneer",             price:280, type:"veg",    cat:"main",    available:true },
  { id:2,  name:"Butter Chicken",     desc:"Tender chicken in velvety butter sauce",           price:340, type:"nonveg", cat:"main",    available:true },
  { id:3,  name:"Dal Makhani",        desc:"Slow-cooked black lentils in butter",              price:220, type:"veg",    cat:"main",    available:true },
  { id:4,  name:"Chicken Tikka",      desc:"Tandoor-grilled marinated chicken",                price:380, type:"nonveg", cat:"starter", available:true },
  { id:5,  name:"Veg Biryani",        desc:"Fragrant basmati with seasonal vegetables",        price:260, type:"veg",    cat:"main",    available:true },
  { id:6,  name:"Gulab Jamun",        desc:"Milk dumplings in rose & cardamom syrup",          price:150, type:"veg",    cat:"dessert", available:true },
  { id:7,  name:"Mutton Rogan Josh",  desc:"Slow-cooked mutton in Kashmiri spices",           price:480, type:"nonveg", cat:"main",    available:true },
  { id:8,  name:"Rasmalai",           desc:"Paneer in saffron-infused sweetened milk",         price:180, type:"veg",    cat:"dessert", available:true },
  { id:9,  name:"Seekh Kebab",        desc:"Minced lamb skewers with herbs",                   price:420, type:"nonveg", cat:"starter", available:true },
  { id:10, name:"Hara Bhara Kebab",   desc:"Green vegetable patties with mint chutney",        price:200, type:"veg",    cat:"starter", available:true },
  { id:11, name:"Chicken Biryani",    desc:"Aromatic layered rice with chicken",               price:360, type:"nonveg", cat:"main",    available:true },
  { id:12, name:"Kheer",              desc:"Creamy rice pudding with cardamom & nuts",         price:140, type:"veg",    cat:"dessert", available:true },
];

// ── GET /api/menu — All items with filters ────────────────
const getMenuItems = (req, res) => {
  const { type, cat, minPrice, maxPrice, available } = req.query;

  let items = [...menuItems];

  if (type)       items = items.filter(i => i.type === type);
  if (cat)        items = items.filter(i => i.cat === cat);
  if (minPrice)   items = items.filter(i => i.price >= Number(minPrice));
  if (maxPrice)   items = items.filter(i => i.price <= Number(maxPrice));
  if (available !== undefined) items = items.filter(i => i.available === (available === 'true'));

  res.json({
    success: true,
    count: items.length,
    items,
    filters: { types: ['veg','nonveg'], categories: ['starter','main','dessert'] },
  });
};

// ── GET /api/menu/:id ─────────────────────────────────────
const getMenuItemById = (req, res) => {
  const item = menuItems.find(i => i.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({ success: false, message: 'Dish not found.' });
  res.json({ success: true, item });
};

module.exports = { getMenuItems, getMenuItemById };
