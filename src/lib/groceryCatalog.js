// 800+ grocery articles with barcodes for Example Retail UAE
// Categories: fruits_veg, dairy_eggs, meat_poultry, seafood, bakery, beverages,
//             snacks, pantry, frozen, household, personal_care, baby,
//             indian, filipino, arabic, breakfast, cleaning

export const CATALOG = [
  // ── FRUITS & VEGETABLES ──────────────────────────────────────────────────
  { barcode: '6291001010101', name: 'Tomatoes (1kg)', category: 'fruits_veg', price: 4.50, unit: 'kg', tags: ['vegetable','salad','fresh'] },
  { barcode: '6291001010102', name: 'Cucumber (1kg)', category: 'fruits_veg', price: 3.75, unit: 'kg', tags: ['vegetable','salad','fresh'] },
  { barcode: '6291001010103', name: 'Onions (1kg)', category: 'fruits_veg', price: 3.00, unit: 'kg', tags: ['vegetable','cooking','basic'] },
  { barcode: '6291001010104', name: 'Garlic (250g)', category: 'fruits_veg', price: 4.25, unit: 'pack', tags: ['vegetable','cooking','spice'] },
  { barcode: '6291001010105', name: 'Ginger (250g)', category: 'fruits_veg', price: 3.50, unit: 'pack', tags: ['vegetable','spice','indian'] },
  { barcode: '6291001010106', name: 'Potatoes (2kg)', category: 'fruits_veg', price: 6.50, unit: 'bag', tags: ['vegetable','cooking','basic'] },
  { barcode: '6291001010107', name: 'Carrots (1kg)', category: 'fruits_veg', price: 4.00, unit: 'kg', tags: ['vegetable','fresh','healthy'] },
  { barcode: '6291001010108', name: 'Capsicum Red (500g)', category: 'fruits_veg', price: 5.50, unit: 'pack', tags: ['vegetable','pepper','cooking'] },
  { barcode: '6291001010109', name: 'Capsicum Green (500g)', category: 'fruits_veg', price: 4.75, unit: 'pack', tags: ['vegetable','pepper','cooking'] },
  { barcode: '6291001010110', name: 'Spinach (250g)', category: 'fruits_veg', price: 3.50, unit: 'pack', tags: ['vegetable','leafy','healthy'] },
  { barcode: '6291001010111', name: 'Coriander (100g)', category: 'fruits_veg', price: 1.50, unit: 'bunch', tags: ['herb','cooking','indian','arabic'] },
  { barcode: '6291001010112', name: 'Mint Leaves (100g)', category: 'fruits_veg', price: 1.75, unit: 'bunch', tags: ['herb','fresh','beverage'] },
  { barcode: '6291001010113', name: 'Green Chilli (200g)', category: 'fruits_veg', price: 2.50, unit: 'pack', tags: ['chilli','spice','indian','filipino'] },
  { barcode: '6291001010114', name: 'Lemon (500g)', category: 'fruits_veg', price: 4.00, unit: 'pack', tags: ['citrus','fresh','cooking'] },
  { barcode: '6291001010115', name: 'Banana (1kg)', category: 'fruits_veg', price: 5.00, unit: 'kg', tags: ['fruit','fresh','breakfast'] },
  { barcode: '6291001010116', name: 'Apple Fuji (1kg)', category: 'fruits_veg', price: 9.50, unit: 'kg', tags: ['fruit','fresh','snack'] },
  { barcode: '6291001010117', name: 'Orange (1kg)', category: 'fruits_veg', price: 7.50, unit: 'kg', tags: ['fruit','citrus','juice'] },
  { barcode: '6291001010118', name: 'Mango Alphonso (4pc)', category: 'fruits_veg', price: 18.00, unit: 'pack', tags: ['fruit','indian','seasonal'] },
  { barcode: '6291001010119', name: 'Watermelon (whole)', category: 'fruits_veg', price: 15.00, unit: 'piece', tags: ['fruit','summer','fresh'] },
  { barcode: '6291001010120', name: 'Grapes Red Seedless (500g)', category: 'fruits_veg', price: 9.00, unit: 'pack', tags: ['fruit','fresh','snack'] },
  { barcode: '6291001010121', name: 'Strawberries (250g)', category: 'fruits_veg', price: 12.00, unit: 'pack', tags: ['fruit','fresh','dessert'] },
  { barcode: '6291001010122', name: 'Avocado (2pc)', category: 'fruits_veg', price: 11.00, unit: 'pack', tags: ['fruit','healthy','salad'] },
  { barcode: '6291001010123', name: 'Broccoli (500g)', category: 'fruits_veg', price: 6.50, unit: 'pack', tags: ['vegetable','healthy','fresh'] },
  { barcode: '6291001010124', name: 'Cauliflower (1pc)', category: 'fruits_veg', price: 5.50, unit: 'piece', tags: ['vegetable','cooking','indian'] },
  { barcode: '6291001010125', name: 'Cabbage (1pc)', category: 'fruits_veg', price: 4.00, unit: 'piece', tags: ['vegetable','cooking','salad'] },
  { barcode: '6291001010126', name: 'Eggplant / Brinjal (500g)', category: 'fruits_veg', price: 4.50, unit: 'pack', tags: ['vegetable','arabic','cooking'] },
  { barcode: '6291001010127', name: 'Zucchini (500g)', category: 'fruits_veg', price: 5.00, unit: 'pack', tags: ['vegetable','cooking','healthy'] },
  { barcode: '6291001010128', name: 'Spring Onion (100g)', category: 'fruits_veg', price: 1.50, unit: 'bunch', tags: ['vegetable','cooking','salad'] },
  { barcode: '6291001010129', name: 'Mushrooms Button (250g)', category: 'fruits_veg', price: 7.50, unit: 'pack', tags: ['vegetable','cooking','pizza'] },
  { barcode: '6291001010130', name: 'Pumpkin (1kg)', category: 'fruits_veg', price: 5.00, unit: 'kg', tags: ['vegetable','cooking','soup'] },
  { barcode: '6291001010131', name: 'Sweet Potato (1kg)', category: 'fruits_veg', price: 6.00, unit: 'kg', tags: ['vegetable','healthy','cooking'] },
  { barcode: '6291001010132', name: 'Beetroot (500g)', category: 'fruits_veg', price: 4.50, unit: 'pack', tags: ['vegetable','healthy','salad'] },
  { barcode: '6291001010133', name: 'Okra / Ladies Finger (500g)', category: 'fruits_veg', price: 5.50, unit: 'pack', tags: ['vegetable','arabic','indian','cooking'] },
  { barcode: '6291001010134', name: 'Bitter Gourd (500g)', category: 'fruits_veg', price: 5.00, unit: 'pack', tags: ['vegetable','indian','healthy'] },
  { barcode: '6291001010135', name: 'Drumstick / Moringa (250g)', category: 'fruits_veg', price: 4.00, unit: 'pack', tags: ['vegetable','indian','sambar'] },
  { barcode: '6291001010136', name: 'Raw Banana (1kg)', category: 'fruits_veg', price: 4.50, unit: 'kg', tags: ['vegetable','indian','cooking'] },
  { barcode: '6291001010137', name: 'Baby Corn (200g)', category: 'fruits_veg', price: 6.00, unit: 'pack', tags: ['vegetable','stir_fry','fresh'] },
  { barcode: '6291001010138', name: 'Dates Medjool (500g)', category: 'fruits_veg', price: 28.00, unit: 'pack', tags: ['fruit','arabic','halal','snack'] },
  { barcode: '6291001010139', name: 'Figs Fresh (250g)', category: 'fruits_veg', price: 15.00, unit: 'pack', tags: ['fruit','arabic','fresh'] },
  { barcode: '6291001010140', name: 'Pomegranate (2pc)', category: 'fruits_veg', price: 12.00, unit: 'pack', tags: ['fruit','arabic','healthy'] },

  // ── DAIRY & EGGS ─────────────────────────────────────────────────────────
  { barcode: '6291002020101', name: 'Full Cream Milk 1L — Almarai', category: 'dairy_eggs', price: 6.25, unit: 'litre', tags: ['milk','dairy','breakfast'] },
  { barcode: '6291002020102', name: 'Full Cream Milk 1L — Al Rawabi', category: 'dairy_eggs', price: 5.75, unit: 'litre', tags: ['milk','dairy','breakfast'] },
  { barcode: '6291002020103', name: 'Full Cream Milk 2L — Al Ain', category: 'dairy_eggs', price: 10.50, unit: 'litre', tags: ['milk','dairy','family'] },
  { barcode: '6291002020104', name: 'Low Fat Milk 1L — Almarai', category: 'dairy_eggs', price: 6.50, unit: 'litre', tags: ['milk','dairy','healthy','low_fat'] },
  { barcode: '6291002020105', name: 'Skimmed Milk 1L — Almarai', category: 'dairy_eggs', price: 6.50, unit: 'litre', tags: ['milk','dairy','healthy','diet'] },
  { barcode: '6291002020106', name: 'UHT Milk 1L — Nada', category: 'dairy_eggs', price: 5.25, unit: 'litre', tags: ['milk','dairy','uht'] },
  { barcode: '6291002020107', name: 'Laban 1L — Al Rawabi', category: 'dairy_eggs', price: 5.50, unit: 'litre', tags: ['laban','dairy','arabic'] },
  { barcode: '6291002020108', name: 'Laban 1L — Al Ain', category: 'dairy_eggs', price: 5.25, unit: 'litre', tags: ['laban','dairy','arabic'] },
  { barcode: '6291002020109', name: 'Yoghurt Plain 500g — Almarai', category: 'dairy_eggs', price: 7.50, unit: 'tub', tags: ['yoghurt','dairy','breakfast'] },
  { barcode: '6291002020110', name: 'Greek Yoghurt 400g — Activia', category: 'dairy_eggs', price: 12.00, unit: 'tub', tags: ['yoghurt','dairy','healthy','breakfast'] },
  { barcode: '6291002020111', name: 'Labneh 500g — Almarai', category: 'dairy_eggs', price: 9.00, unit: 'tub', tags: ['labneh','dairy','arabic','breakfast'] },
  { barcode: '6291002020112', name: 'Labneh 500g — Puck', category: 'dairy_eggs', price: 8.50, unit: 'tub', tags: ['labneh','dairy','arabic','breakfast'] },
  { barcode: '6291002020113', name: 'Cream Cheese 200g — Philadelphia', category: 'dairy_eggs', price: 14.50, unit: 'pack', tags: ['cheese','dairy','bread','breakfast'] },
  { barcode: '6291002020114', name: 'Cheddar Slices 200g — Kraft', category: 'dairy_eggs', price: 13.75, unit: 'pack', tags: ['cheese','dairy','sandwich'] },
  { barcode: '6291002020115', name: 'White Cheese 500g — Almarai', category: 'dairy_eggs', price: 16.50, unit: 'pack', tags: ['cheese','dairy','arabic','breakfast'] },
  { barcode: '6291002020116', name: 'Halloumi 250g — Almarai', category: 'dairy_eggs', price: 18.00, unit: 'pack', tags: ['cheese','dairy','halal','grilling'] },
  { barcode: '6291002020117', name: 'Mozzarella 200g — Lurpak', category: 'dairy_eggs', price: 15.00, unit: 'pack', tags: ['cheese','dairy','pizza','italian'] },
  { barcode: '6291002020118', name: 'Butter Unsalted 200g — Lurpak', category: 'dairy_eggs', price: 16.50, unit: 'pack', tags: ['butter','dairy','baking','cooking'] },
  { barcode: '6291002020119', name: 'Butter Salted 200g — Almarai', category: 'dairy_eggs', price: 13.50, unit: 'pack', tags: ['butter','dairy','bread','breakfast'] },
  { barcode: '6291002020120', name: 'Cooking Cream 200ml — Almarai', category: 'dairy_eggs', price: 8.50, unit: 'pack', tags: ['cream','dairy','cooking','pasta'] },
  { barcode: '6291002020121', name: 'Whipping Cream 200ml — Almarai', category: 'dairy_eggs', price: 9.00, unit: 'pack', tags: ['cream','dairy','dessert','baking'] },
  { barcode: '6291002020122', name: 'Eggs Free Range 6pc — Al Ain', category: 'dairy_eggs', price: 10.50, unit: 'pack', tags: ['eggs','protein','breakfast','halal'] },
  { barcode: '6291002020123', name: 'Eggs Free Range 12pc — Al Ain', category: 'dairy_eggs', price: 19.00, unit: 'pack', tags: ['eggs','protein','breakfast','halal'] },
  { barcode: '6291002020124', name: 'Eggs Organic 6pc — Happy Egg', category: 'dairy_eggs', price: 14.00, unit: 'pack', tags: ['eggs','organic','breakfast','halal'] },
  { barcode: '6291002020125', name: 'Paneer 200g — ID Fresh', category: 'dairy_eggs', price: 13.50, unit: 'pack', tags: ['paneer','dairy','indian','vegetarian'] },
  { barcode: '6291002020126', name: 'Paneer 400g — Amul', category: 'dairy_eggs', price: 22.00, unit: 'pack', tags: ['paneer','dairy','indian','vegetarian'] },

  // ── MEAT & POULTRY ───────────────────────────────────────────────────────
  { barcode: '6291003030101', name: 'Fresh Whole Chicken 1kg — Al Ain', category: 'meat_poultry', price: 18.50, unit: 'kg', tags: ['chicken','halal','meat','protein'] },
  { barcode: '6291003030102', name: 'Chicken Breast Boneless 500g — Al Ain', category: 'meat_poultry', price: 17.50, unit: 'pack', tags: ['chicken','halal','meat','healthy','diet'] },
  { barcode: '6291003030103', name: 'Chicken Thighs 1kg — Example', category: 'meat_poultry', price: 22.00, unit: 'pack', tags: ['chicken','halal','meat','grilling'] },
  { barcode: '6291003030104', name: 'Chicken Wings 1kg — Al Ain', category: 'meat_poultry', price: 19.50, unit: 'pack', tags: ['chicken','halal','meat','snack'] },
  { barcode: '6291003030105', name: 'Chicken Mince 500g — Al Ain', category: 'meat_poultry', price: 16.00, unit: 'pack', tags: ['chicken','halal','meat','keema','indian'] },
  { barcode: '6291003030106', name: 'Chicken Liver 500g — Halal', category: 'meat_poultry', price: 12.00, unit: 'pack', tags: ['chicken','halal','organ','liver'] },
  { barcode: '6291003030107', name: 'Lamb Chops 500g — UAE Local', category: 'meat_poultry', price: 38.00, unit: 'pack', tags: ['lamb','halal','meat','grilling','arabic'] },
  { barcode: '6291003030108', name: 'Lamb Mince 500g — UAE Local', category: 'meat_poultry', price: 34.00, unit: 'pack', tags: ['lamb','halal','meat','keema','arabic','indian'] },
  { barcode: '6291003030109', name: 'Lamb Shoulder 1kg — Halal', category: 'meat_poultry', price: 65.00, unit: 'kg', tags: ['lamb','halal','meat','stew','arabic'] },
  { barcode: '6291003030110', name: 'Mutton Bone-in 1kg — Halal', category: 'meat_poultry', price: 58.00, unit: 'kg', tags: ['mutton','halal','meat','biryani','indian','arabic'] },
  { barcode: '6291003030111', name: 'Beef Mince 500g — Halal', category: 'meat_poultry', price: 29.00, unit: 'pack', tags: ['beef','halal','meat','burger','keema'] },
  { barcode: '6291003030112', name: 'Beef Steak 300g — Halal', category: 'meat_poultry', price: 42.00, unit: 'pack', tags: ['beef','halal','meat','grilling','steak'] },
  { barcode: '6291003030113', name: 'Beef Ribs 1kg — Halal', category: 'meat_poultry', price: 75.00, unit: 'kg', tags: ['beef','halal','meat','bbq','grilling'] },
  { barcode: '6291003030114', name: 'Chicken Shawarma Strips 500g — Halal', category: 'meat_poultry', price: 24.00, unit: 'pack', tags: ['chicken','halal','shawarma','arabic','ready'] },
  { barcode: '6291003030115', name: 'Chicken Kabab Mix 500g — Halal', category: 'meat_poultry', price: 26.00, unit: 'pack', tags: ['chicken','halal','kabab','arabic','grilling'] },
  { barcode: '6291003030116', name: 'Kafta Beef Mix 500g — Halal', category: 'meat_poultry', price: 32.00, unit: 'pack', tags: ['beef','halal','kafta','arabic','grilling'] },
  { barcode: '6291003030117', name: 'Longanisa Pork-free 500g — Farmfresh', category: 'meat_poultry', price: 28.00, unit: 'pack', tags: ['sausage','halal','filipino','breakfast'] },
  { barcode: '6291003030118', name: 'Tocino Chicken 500g — Magnolia', category: 'meat_poultry', price: 27.50, unit: 'pack', tags: ['chicken','halal','filipino','breakfast','sweet'] },
  { barcode: '6291003030119', name: 'Turkey Whole 2kg — Halal', category: 'meat_poultry', price: 85.00, unit: 'kg', tags: ['turkey','halal','meat','festive'] },
  { barcode: '6291003030120', name: 'Duck Whole 1.5kg — Halal', category: 'meat_poultry', price: 72.00, unit: 'piece', tags: ['duck','halal','meat','special'] },

  // ── SEAFOOD ───────────────────────────────────────────────────────────────
  { barcode: '6291004040101', name: 'Hammour Fillet 500g — Fresh', category: 'seafood', price: 55.00, unit: 'pack', tags: ['fish','seafood','halal','UAE'] },
  { barcode: '6291004040102', name: 'Salmon Fillet 400g — Norwegian', category: 'seafood', price: 58.00, unit: 'pack', tags: ['fish','seafood','omega3','healthy'] },
  { barcode: '6291004040103', name: 'Tuna Steak 400g — Fresh', category: 'seafood', price: 52.00, unit: 'pack', tags: ['fish','seafood','healthy','protein'] },
  { barcode: '6291004040104', name: 'Shrimp Peeled 500g — Frozen', category: 'seafood', price: 38.00, unit: 'pack', tags: ['shrimp','seafood','halal','cooking'] },
  { barcode: '6291004040105', name: 'King Prawns 500g — Fresh', category: 'seafood', price: 65.00, unit: 'pack', tags: ['prawn','seafood','halal','special'] },
  { barcode: '6291004040106', name: 'Bangus (Milkfish) Whole 1kg — Filipino', category: 'seafood', price: 32.00, unit: 'kg', tags: ['fish','seafood','filipino','sinangag'] },
  { barcode: '6291004040107', name: 'Tilapia Whole 500g — Fresh', category: 'seafood', price: 22.00, unit: 'piece', tags: ['fish','seafood','affordable','indian'] },
  { barcode: '6291004040108', name: 'Sardines Canned (in tomato) — Ligo', category: 'seafood', price: 4.50, unit: 'can', tags: ['fish','canned','filipino','budget'] },
  { barcode: '6291004040109', name: 'Tuna Canned in Brine — Albacore', category: 'seafood', price: 9.50, unit: 'can', tags: ['fish','canned','protein','healthy'] },
  { barcode: '6291004040110', name: 'Mackerel Whole 1kg — Fresh', category: 'seafood', price: 28.00, unit: 'kg', tags: ['fish','seafood','omega3','grilling'] },
  { barcode: '6291004040111', name: 'Squid Whole 500g — Fresh', category: 'seafood', price: 35.00, unit: 'pack', tags: ['squid','seafood','calamari','cooking'] },
  { barcode: '6291004040112', name: 'Crab Frozen 1kg — Halal', category: 'seafood', price: 55.00, unit: 'pack', tags: ['crab','seafood','special','filipino'] },

  // ── BAKERY ────────────────────────────────────────────────────────────────
  { barcode: '6291005050101', name: 'Arabic Bread 6pc — Sunbulah', category: 'bakery', price: 3.50, unit: 'pack', tags: ['bread','arabic','halal','breakfast'] },
  { barcode: '6291005050102', name: 'Brown Bread Sliced — Warburtons', category: 'bakery', price: 9.50, unit: 'loaf', tags: ['bread','healthy','breakfast','sandwich'] },
  { barcode: '6291005050103', name: 'White Bread Sliced — Warburtons', category: 'bakery', price: 8.50, unit: 'loaf', tags: ['bread','breakfast','sandwich'] },
  { barcode: '6291005050104', name: 'Whole Wheat Bread — Almarai', category: 'bakery', price: 8.75, unit: 'loaf', tags: ['bread','healthy','breakfast','wholegrain'] },
  { barcode: '6291005050105', name: 'Pita Bread 6pc — Sunbulah', category: 'bakery', price: 4.50, unit: 'pack', tags: ['bread','arabic','pita','halal'] },
  { barcode: '6291005050106', name: 'Croissant Butter 4pc — Almarai', category: 'bakery', price: 12.00, unit: 'pack', tags: ['bakery','breakfast','butter','pastry'] },
  { barcode: '6291005050107', name: 'Baguette French 1pc — Artisan', category: 'bakery', price: 7.50, unit: 'piece', tags: ['bread','french','baguette'] },
  { barcode: '6291005050108', name: 'Burger Buns 6pc — Sadia', category: 'bakery', price: 7.00, unit: 'pack', tags: ['bread','burger','buns'] },
  { barcode: '6291005050109', name: 'Roti / Chapati 10pc — Kawan', category: 'bakery', price: 8.00, unit: 'pack', tags: ['roti','bread','indian','chapati'] },
  { barcode: '6291005050110', name: 'Naan Garlic 4pc — Kawan', category: 'bakery', price: 10.00, unit: 'pack', tags: ['naan','bread','indian','garlic'] },
  { barcode: '6291005050111', name: 'Paratha 5pc — Kawan', category: 'bakery', price: 12.00, unit: 'pack', tags: ['paratha','bread','indian','breakfast'] },
  { barcode: '6291005050112', name: 'Tortilla Wrap 8pc — Mission', category: 'bakery', price: 11.50, unit: 'pack', tags: ['wrap','bread','mexican','lunch'] },
  { barcode: '6291005050113', name: 'Pandesal 6pc — Philippine Style', category: 'bakery', price: 8.50, unit: 'pack', tags: ['bread','filipino','breakfast','sweet'] },
  { barcode: '6291005050114', name: 'Hopia Monggo 6pc — Goldilocks', category: 'bakery', price: 14.00, unit: 'pack', tags: ['pastry','filipino','snack','sweet'] },

  // ── BEVERAGES ─────────────────────────────────────────────────────────────
  { barcode: '6291006060101', name: 'Water Still 1.5L — Al Ain', category: 'beverages', price: 2.25, unit: 'bottle', tags: ['water','drinks','basic'] },
  { barcode: '6291006060102', name: 'Water Still 6x1.5L — Al Ain', category: 'beverages', price: 12.00, unit: 'pack', tags: ['water','drinks','bulk','family'] },
  { barcode: '6291006060103', name: 'Sparkling Water 500ml — San Pellegrino', category: 'beverages', price: 6.50, unit: 'bottle', tags: ['water','sparkling','drinks'] },
  { barcode: '6291006060104', name: 'Orange Juice 1L — Almarai', category: 'beverages', price: 9.50, unit: 'carton', tags: ['juice','orange','breakfast','vitamin'] },
  { barcode: '6291006060105', name: 'Mango Juice 1L — Rani', category: 'beverages', price: 8.75, unit: 'carton', tags: ['juice','mango','indian','arabic'] },
  { barcode: '6291006060106', name: 'Mixed Fruit Juice 1L — Almarai', category: 'beverages', price: 9.00, unit: 'carton', tags: ['juice','fruit','breakfast'] },
  { barcode: '6291006060107', name: 'Pomegranate Juice 1L — Almarai', category: 'beverages', price: 12.50, unit: 'carton', tags: ['juice','pomegranate','healthy','arabic'] },
  { barcode: '6291006060108', name: 'Tea Bags 100pc — Lipton Yellow', category: 'beverages', price: 14.50, unit: 'box', tags: ['tea','hot_drink','breakfast'] },
  { barcode: '6291006060109', name: 'Karak Tea Mix 500g — Crown', category: 'beverages', price: 18.00, unit: 'pack', tags: ['tea','karak','arabic','breakfast','hot'] },
  { barcode: '6291006060110', name: 'Instant Coffee 200g — Nescafe Classic', category: 'beverages', price: 22.00, unit: 'jar', tags: ['coffee','hot_drink','breakfast'] },
  { barcode: '6291006060111', name: 'Coffee Arabica Ground 250g — Lavazza', category: 'beverages', price: 38.00, unit: 'pack', tags: ['coffee','ground','arabic','special'] },
  { barcode: '6291006060112', name: 'Coca-Cola 330ml 6-pack', category: 'beverages', price: 18.00, unit: 'pack', tags: ['soda','fizzy','drinks','cola'] },
  { barcode: '6291006060113', name: 'Pepsi 330ml 6-pack', category: 'beverages', price: 16.50, unit: 'pack', tags: ['soda','fizzy','drinks','cola'] },
  { barcode: '6291006060114', name: 'Red Bull Energy 250ml', category: 'beverages', price: 8.50, unit: 'can', tags: ['energy','drink','caffeine'] },
  { barcode: '6291006060115', name: 'Tropicana Apple 1L', category: 'beverages', price: 11.00, unit: 'carton', tags: ['juice','apple','healthy'] },
  { barcode: '6291006060116', name: 'Coconut Water 330ml — Vita Coco', category: 'beverages', price: 9.50, unit: 'can', tags: ['coconut','healthy','hydration','filipino'] },
  { barcode: '6291006060117', name: 'Tamarind Drink 500ml — Tamr', category: 'beverages', price: 6.50, unit: 'bottle', tags: ['tamarind','juice','arabic','cold'] },
  { barcode: '6291006060118', name: 'Rose Water Drink 500ml — Gulabi', category: 'beverages', price: 7.00, unit: 'bottle', tags: ['rose','drink','arabic','indian'] },
  { barcode: '6291006060119', name: 'Lemon Mint Drink 1L — Almarai', category: 'beverages', price: 8.50, unit: 'carton', tags: ['lemon','mint','refreshing','arabic'] },
  { barcode: '6291006060120', name: '7UP 2L', category: 'beverages', price: 7.50, unit: 'bottle', tags: ['soda','fizzy','lemon','drinks'] },

  // ── RICE, GRAINS & FLOUR ──────────────────────────────────────────────────
  { barcode: '6291007070101', name: 'Basmati Rice 5kg — Daawat', category: 'pantry', price: 32.00, unit: 'bag', tags: ['rice','basmati','indian','biryani','basic'] },
  { barcode: '6291007070102', name: 'Basmati Rice 10kg — Daawat', category: 'pantry', price: 58.00, unit: 'bag', tags: ['rice','basmati','indian','biryani','bulk'] },
  { barcode: '6291007070103', name: 'Jasmine Rice 5kg — Royal Umbrella', category: 'pantry', price: 28.00, unit: 'bag', tags: ['rice','jasmine','thai','filipino'] },
  { barcode: '6291007070104', name: 'Short Grain White Rice 5kg — Sunwhite', category: 'pantry', price: 24.00, unit: 'bag', tags: ['rice','white','basic','machboos','arabic'] },
  { barcode: '6291007070105', name: 'Brown Rice 2kg — Sunwhite', category: 'pantry', price: 18.50, unit: 'bag', tags: ['rice','brown','healthy','wholegrain'] },
  { barcode: '6291007070106', name: 'Wheat Flour 1kg — Sunwhite', category: 'pantry', price: 5.50, unit: 'bag', tags: ['flour','wheat','baking','basic'] },
  { barcode: '6291007070107', name: 'Wheat Flour 5kg — Sunwhite', category: 'pantry', price: 22.00, unit: 'bag', tags: ['flour','wheat','baking','bulk'] },
  { barcode: '6291007070108', name: 'Atta Wheat Flour 10kg — Pillsbury', category: 'pantry', price: 38.00, unit: 'bag', tags: ['atta','flour','indian','roti','chapati'] },
  { barcode: '6291007070109', name: 'Semolina 1kg — Sunwhite', category: 'pantry', price: 6.50, unit: 'bag', tags: ['semolina','baking','arabic','halwa'] },
  { barcode: '6291007070110', name: 'Oats Rolled 500g — Quaker', category: 'pantry', price: 12.50, unit: 'pack', tags: ['oats','breakfast','healthy','wholegrain'] },
  { barcode: '6291007070111', name: 'Cornflakes 500g — Kelloggs', category: 'pantry', price: 15.00, unit: 'box', tags: ['cereal','breakfast','cornflakes'] },
  { barcode: '6291007070112', name: 'Bulgur Wheat 500g — Sunwhite', category: 'pantry', price: 8.50, unit: 'pack', tags: ['bulgur','grain','arabic','healthy','tabouleh'] },
  { barcode: '6291007070113', name: 'Quinoa 500g — Healthy Farm', category: 'pantry', price: 24.00, unit: 'pack', tags: ['quinoa','grain','healthy','protein','diet'] },
  { barcode: '6291007070114', name: 'Freekeh 500g — Al Fares', category: 'pantry', price: 18.00, unit: 'pack', tags: ['freekeh','grain','arabic','healthy'] },

  // ── LENTILS, PULSES & LEGUMES ─────────────────────────────────────────────
  { barcode: '6291007070201', name: 'Toor Dal 1kg — MDH', category: 'pantry', price: 14.00, unit: 'pack', tags: ['lentil','dal','indian','protein','vegetarian'] },
  { barcode: '6291007070202', name: 'Moong Dal 1kg — Laxmi', category: 'pantry', price: 13.50, unit: 'pack', tags: ['lentil','dal','indian','protein','vegetarian'] },
  { barcode: '6291007070203', name: 'Masoor Dal 1kg — Laxmi', category: 'pantry', price: 12.00, unit: 'pack', tags: ['lentil','dal','indian','red_lentil','vegetarian'] },
  { barcode: '6291007070204', name: 'Chana Dal 1kg — Laxmi', category: 'pantry', price: 13.00, unit: 'pack', tags: ['lentil','dal','indian','chickpea','vegetarian'] },
  { barcode: '6291007070205', name: 'Urad Dal 1kg — Laxmi', category: 'pantry', price: 16.00, unit: 'pack', tags: ['lentil','dal','indian','idli','dosa'] },
  { barcode: '6291007070206', name: 'Chickpeas Canned 400g — Meri', category: 'pantry', price: 5.50, unit: 'can', tags: ['chickpea','protein','arabic','hummus','vegetarian'] },
  { barcode: '6291007070207', name: 'Chickpeas Dry 500g — Sunwhite', category: 'pantry', price: 8.00, unit: 'pack', tags: ['chickpea','protein','arabic','hummus'] },
  { barcode: '6291007070208', name: 'Red Kidney Beans Canned 400g — Meri', category: 'pantry', price: 5.50, unit: 'can', tags: ['beans','protein','rajma','indian'] },
  { barcode: '6291007070209', name: 'Black Eyed Peas 500g — Sunwhite', category: 'pantry', price: 9.00, unit: 'pack', tags: ['beans','protein','arabic','lobia'] },
  { barcode: '6291007070210', name: 'Green Lentils 500g — Sunwhite', category: 'pantry', price: 10.50, unit: 'pack', tags: ['lentil','protein','soup','arabic'] },

  // ── PASTA, NOODLES & READY MIXES ─────────────────────────────────────────
  { barcode: '6291007070301', name: 'Penne Pasta 500g — Barilla', category: 'pantry', price: 9.50, unit: 'pack', tags: ['pasta','italian','cooking','dinner'] },
  { barcode: '6291007070302', name: 'Spaghetti 500g — Barilla', category: 'pantry', price: 9.50, unit: 'pack', tags: ['pasta','italian','spaghetti','dinner'] },
  { barcode: '6291007070303', name: 'Fusilli 500g — Barilla', category: 'pantry', price: 9.50, unit: 'pack', tags: ['pasta','italian','cooking'] },
  { barcode: '6291007070304', name: 'Vermicelli 200g — Bambino', category: 'pantry', price: 4.50, unit: 'pack', tags: ['vermicelli','indian','dessert','semiya'] },
  { barcode: '6291007070305', name: 'Lucky Me Pancit Canton 80g', category: 'pantry', price: 2.50, unit: 'pack', tags: ['noodle','filipino','instant','budget'] },
  { barcode: '6291007070306', name: 'Maggi 2-Minute Noodles 4-pack', category: 'pantry', price: 8.50, unit: 'pack', tags: ['noodle','instant','quick','snack'] },
  { barcode: '6291007070307', name: 'Cup Noodles Chicken 75g — Nissin', category: 'pantry', price: 4.50, unit: 'cup', tags: ['noodle','instant','cup','quick'] },
  { barcode: '6291007070308', name: 'Sinigang Mix 40g — Knorr', category: 'pantry', price: 3.50, unit: 'pack', tags: ['mix','filipino','soup','sinigang'] },
  { barcode: '6291007070309', name: 'Adobo Mix 40g — Mama Sita', category: 'pantry', price: 4.00, unit: 'pack', tags: ['mix','filipino','adobo','cooking'] },
  { barcode: '6291007070310', name: 'Kare-Kare Mix 50g — Mama Sita', category: 'pantry', price: 4.50, unit: 'pack', tags: ['mix','filipino','kare_kare','cooking'] },

  // ── OILS, VINEGAR & CONDIMENTS ────────────────────────────────────────────
  { barcode: '6291008080101', name: 'Sunflower Oil 1L — Noor', category: 'pantry', price: 14.50, unit: 'bottle', tags: ['oil','cooking','basic','frying'] },
  { barcode: '6291008080102', name: 'Sunflower Oil 3L — Noor', category: 'pantry', price: 38.00, unit: 'bottle', tags: ['oil','cooking','bulk','frying'] },
  { barcode: '6291008080103', name: 'Olive Oil Extra Virgin 500ml — Borges', category: 'pantry', price: 22.00, unit: 'bottle', tags: ['oil','olive','healthy','salad','cooking'] },
  { barcode: '6291008080104', name: 'Olive Oil Extra Virgin 1L — Carbonell', category: 'pantry', price: 38.00, unit: 'bottle', tags: ['oil','olive','healthy','cooking'] },
  { barcode: '6291008080105', name: 'Coconut Oil 500ml — Parachute', category: 'pantry', price: 18.50, unit: 'bottle', tags: ['oil','coconut','indian','filipino','cooking'] },
  { barcode: '6291008080106', name: 'White Vinegar 750ml — Heinz', category: 'pantry', price: 8.50, unit: 'bottle', tags: ['vinegar','cooking','cleaning'] },
  { barcode: '6291008080107', name: 'Apple Cider Vinegar 500ml — Bragg', category: 'pantry', price: 22.00, unit: 'bottle', tags: ['vinegar','healthy','diet','cooking'] },
  { barcode: '6291008080108', name: 'Soy Sauce 640ml — Kikkoman', category: 'pantry', price: 16.00, unit: 'bottle', tags: ['sauce','soy','asian','cooking','filipino'] },
  { barcode: '6291008080109', name: 'Fish Sauce 700ml — Tiparos', category: 'pantry', price: 10.50, unit: 'bottle', tags: ['sauce','fish','asian','filipino','cooking'] },
  { barcode: '6291008080110', name: 'Oyster Sauce 350ml — Lee Kum Kee', category: 'pantry', price: 13.50, unit: 'bottle', tags: ['sauce','oyster','asian','cooking','stirfry'] },
  { barcode: '6291008080111', name: 'Ketchup 500ml — Heinz', category: 'pantry', price: 12.50, unit: 'bottle', tags: ['ketchup','sauce','condiment'] },
  { barcode: '6291008080112', name: 'Mayonnaise 500g — Hellmann\'s', category: 'pantry', price: 16.00, unit: 'jar', tags: ['mayonnaise','sauce','condiment','sandwich'] },
  { barcode: '6291008080113', name: 'Chilli Sauce 340g — Sriracha', category: 'pantry', price: 14.50, unit: 'bottle', tags: ['chilli','sauce','hot','asian'] },
  { barcode: '6291008080114', name: 'BBQ Sauce 500ml — Heinz', category: 'pantry', price: 15.00, unit: 'bottle', tags: ['bbq','sauce','grilling','condiment'] },
  { barcode: '6291008080115', name: 'Tahini 400g — Al Yaman', category: 'pantry', price: 15.00, unit: 'jar', tags: ['tahini','arabic','hummus','sesame'] },
  { barcode: '6291008080116', name: 'Peanut Butter Crunchy 400g — Jif', category: 'pantry', price: 18.00, unit: 'jar', tags: ['peanut_butter','breakfast','spread','snack'] },
  { barcode: '6291008080117', name: 'Honey Pure 500g — Sidr', category: 'pantry', price: 32.00, unit: 'jar', tags: ['honey','natural','breakfast','spread','arabic'] },
  { barcode: '6291008080118', name: 'Date Syrup 350ml — Bateel', category: 'pantry', price: 28.00, unit: 'bottle', tags: ['dates','syrup','arabic','natural','sweet'] },
  { barcode: '6291008080119', name: 'Rose Water 250ml — Cortas', category: 'pantry', price: 9.50, unit: 'bottle', tags: ['rose_water','arabic','baking','dessert'] },
  { barcode: '6291008080120', name: 'Orange Blossom Water 250ml — Cortas', category: 'pantry', price: 9.50, unit: 'bottle', tags: ['orange_blossom','arabic','baking','dessert'] },

  // ── SPICES & MASALAS ─────────────────────────────────────────────────────
  { barcode: '6291009090101', name: 'Cumin Seeds 100g — National', category: 'pantry', price: 4.50, unit: 'pack', tags: ['spice','cumin','indian','arabic','cooking'] },
  { barcode: '6291009090102', name: 'Coriander Powder 100g — National', category: 'pantry', price: 4.00, unit: 'pack', tags: ['spice','coriander','indian','cooking'] },
  { barcode: '6291009090103', name: 'Turmeric Powder 100g — National', category: 'pantry', price: 3.75, unit: 'pack', tags: ['spice','turmeric','indian','yellow','cooking'] },
  { barcode: '6291009090104', name: 'Chilli Powder Red 100g — National', category: 'pantry', price: 4.50, unit: 'pack', tags: ['spice','chilli','hot','cooking','indian'] },
  { barcode: '6291009090105', name: 'Garam Masala 100g — MDH', category: 'pantry', price: 8.50, unit: 'pack', tags: ['spice','masala','indian','biryani','cooking'] },
  { barcode: '6291009090106', name: 'Biryani Masala 50g — Shan', category: 'pantry', price: 6.50, unit: 'pack', tags: ['spice','masala','biryani','indian','mix'] },
  { barcode: '6291009090107', name: 'Chicken Masala 50g — MDH', category: 'pantry', price: 6.00, unit: 'pack', tags: ['spice','masala','chicken','indian','cooking'] },
  { barcode: '6291009090108', name: 'Rajma Masala 50g — Shan', category: 'pantry', price: 6.00, unit: 'pack', tags: ['spice','masala','rajma','beans','indian'] },
  { barcode: '6291009090109', name: 'Sambhar Masala 100g — MDH', category: 'pantry', price: 8.00, unit: 'pack', tags: ['spice','sambar','south_indian','dal'] },
  { barcode: '6291009090110', name: 'Cardamom Green 50g — National', category: 'pantry', price: 12.50, unit: 'pack', tags: ['spice','cardamom','arabic','indian','tea'] },
  { barcode: '6291009090111', name: 'Cinnamon Sticks 50g — National', category: 'pantry', price: 7.00, unit: 'pack', tags: ['spice','cinnamon','arabic','baking'] },
  { barcode: '6291009090112', name: 'Black Pepper Whole 50g — National', category: 'pantry', price: 6.50, unit: 'pack', tags: ['spice','pepper','cooking','basic'] },
  { barcode: '6291009090113', name: 'Saffron 1g — Iranian', category: 'pantry', price: 28.00, unit: 'pack', tags: ['spice','saffron','arabic','indian','special','biryani'] },
  { barcode: '6291009090114', name: 'Baharat Spice Blend 100g — Al Fares', category: 'pantry', price: 9.50, unit: 'pack', tags: ['spice','baharat','arabic','meat','cooking'] },
  { barcode: '6291009090115', name: 'Za\'atar Blend 100g — Al Fares', category: 'pantry', price: 8.00, unit: 'pack', tags: ['spice','zaatar','arabic','bread','thyme'] },
  { barcode: '6291009090116', name: 'Sumac 100g — Al Fares', category: 'pantry', price: 7.50, unit: 'pack', tags: ['spice','sumac','arabic','salad','fattoush'] },
  { barcode: '6291009090117', name: 'Paprika Smoked 50g — National', category: 'pantry', price: 7.50, unit: 'pack', tags: ['spice','paprika','cooking','smoking'] },
  { barcode: '6291009090118', name: 'Bay Leaves 20g — National', category: 'pantry', price: 3.50, unit: 'pack', tags: ['spice','bay_leaf','cooking','biryani'] },
  { barcode: '6291009090119', name: 'Cloves Whole 50g — National', category: 'pantry', price: 8.00, unit: 'pack', tags: ['spice','cloves','arabic','baking','biryani'] },
  { barcode: '6291009090120', name: 'Vanilla Extract 60ml — Bake Easy', category: 'pantry', price: 12.00, unit: 'bottle', tags: ['spice','vanilla','baking','dessert'] },

  // ── CANNED & PRESERVED ───────────────────────────────────────────────────
  { barcode: '6291010100101', name: 'Tomato Paste 400g — Deli France', category: 'pantry', price: 4.75, unit: 'can', tags: ['tomato','canned','cooking','sauce','basic'] },
  { barcode: '6291010100102', name: 'Tomato Diced 400g — Hunt\'s', category: 'pantry', price: 5.50, unit: 'can', tags: ['tomato','canned','cooking','sauce'] },
  { barcode: '6291010100103', name: 'Tomato Puree 500g — Mutti', category: 'pantry', price: 7.50, unit: 'can', tags: ['tomato','puree','cooking','italian'] },
  { barcode: '6291010100104', name: 'Chickpeas Canned 400g — Del Monte', category: 'pantry', price: 5.75, unit: 'can', tags: ['chickpea','canned','protein','hummus'] },
  { barcode: '6291010100105', name: 'Sweet Corn Canned 340g — Del Monte', category: 'pantry', price: 5.25, unit: 'can', tags: ['corn','canned','salad','cooking'] },
  { barcode: '6291010100106', name: 'Mixed Vegetables Canned 400g — Del Monte', category: 'pantry', price: 5.75, unit: 'can', tags: ['vegetables','canned','cooking'] },
  { barcode: '6291010100107', name: 'Pineapple Chunks Canned 565g — Del Monte', category: 'pantry', price: 8.00, unit: 'can', tags: ['pineapple','canned','filipino','dessert'] },
  { barcode: '6291010100108', name: 'Coconut Milk 400ml — Kara', category: 'pantry', price: 8.50, unit: 'can', tags: ['coconut','milk','filipino','indian','curry'] },
  { barcode: '6291010100109', name: 'Coconut Cream 400ml — Kara', category: 'pantry', price: 9.00, unit: 'can', tags: ['coconut','cream','filipino','curry','dessert'] },

  // ── SUGAR, SALT & BAKING ─────────────────────────────────────────────────
  { barcode: '6291011110101', name: 'White Sugar 1kg — Sunwhite', category: 'pantry', price: 5.50, unit: 'bag', tags: ['sugar','baking','basic','sweet'] },
  { barcode: '6291011110102', name: 'Brown Sugar 500g — Tate&Lyle', category: 'pantry', price: 8.50, unit: 'pack', tags: ['sugar','brown','baking','coffee'] },
  { barcode: '6291011110103', name: 'Icing Sugar 500g — Sunwhite', category: 'pantry', price: 7.00, unit: 'pack', tags: ['sugar','icing','baking','cake','decoration'] },
  { barcode: '6291011110104', name: 'Salt Fine 1kg — Al Khair', category: 'pantry', price: 3.50, unit: 'bag', tags: ['salt','basic','cooking','seasoning'] },
  { barcode: '6291011110105', name: 'Baking Powder 100g — Al Khair', category: 'pantry', price: 4.50, unit: 'pack', tags: ['baking_powder','baking','cake'] },
  { barcode: '6291011110106', name: 'Baking Soda 200g — Al Khair', category: 'pantry', price: 4.00, unit: 'pack', tags: ['baking_soda','baking','cleaning'] },
  { barcode: '6291011110107', name: 'Yeast Active Dry 11g — Saf', category: 'pantry', price: 5.00, unit: 'pack', tags: ['yeast','baking','bread'] },
  { barcode: '6291011110108', name: 'Dark Chocolate 200g — Lindt 70%', category: 'pantry', price: 22.00, unit: 'bar', tags: ['chocolate','dark','baking','snack'] },

  // ── SNACKS ────────────────────────────────────────────────────────────────
  { barcode: '6291012120101', name: 'Lays Chips 170g — Classic', category: 'snacks', price: 8.50, unit: 'pack', tags: ['chips','snack','crisps'] },
  { barcode: '6291012120102', name: 'Pringles 165g — Original', category: 'snacks', price: 14.50, unit: 'can', tags: ['chips','snack','pringles'] },
  { barcode: '6291012120103', name: 'Kurkure 90g — Masala', category: 'snacks', price: 5.50, unit: 'pack', tags: ['chips','snack','indian','spicy'] },
  { barcode: '6291012120104', name: 'Cheetos 80g — Crunchy', category: 'snacks', price: 6.00, unit: 'pack', tags: ['chips','snack','cheesy'] },
  { barcode: '6291012120105', name: 'Mixed Nuts 250g — Bayara', category: 'snacks', price: 22.00, unit: 'pack', tags: ['nuts','healthy','snack','arabic'] },
  { barcode: '6291012120106', name: 'Cashews Roasted 200g — Bayara', category: 'snacks', price: 24.00, unit: 'pack', tags: ['nuts','cashew','snack','healthy'] },
  { barcode: '6291012120107', name: 'Almonds 200g — Bayara', category: 'snacks', price: 22.00, unit: 'pack', tags: ['nuts','almond','healthy','snack'] },
  { barcode: '6291012120108', name: 'Pistachios 200g — Bayara', category: 'snacks', price: 28.00, unit: 'pack', tags: ['nuts','pistachio','snack','arabic'] },
  { barcode: '6291012120109', name: 'Dates & Nuts Mix 300g — Bateel', category: 'snacks', price: 35.00, unit: 'pack', tags: ['dates','nuts','arabic','healthy','gift'] },
  { barcode: '6291012120110', name: 'Oreo Cookies 154g', category: 'snacks', price: 9.50, unit: 'pack', tags: ['cookies','snack','chocolate','sweet'] },
  { barcode: '6291012120111', name: 'Digestive Biscuits 400g — McVitie\'s', category: 'snacks', price: 11.00, unit: 'pack', tags: ['biscuit','snack','tea','digestive'] },
  { barcode: '6291012120112', name: 'Marie Biscuits 400g — Britannia', category: 'snacks', price: 8.50, unit: 'pack', tags: ['biscuit','snack','tea','indian'] },
  { barcode: '6291012120113', name: 'Chocolate Wafer 45g — Kit Kat', category: 'snacks', price: 4.50, unit: 'piece', tags: ['chocolate','wafer','snack','sweet'] },
  { barcode: '6291012120114', name: 'Popcorn Butter 100g — Act II', category: 'snacks', price: 7.50, unit: 'pack', tags: ['popcorn','snack','butter','movie'] },
  { barcode: '6291012120115', name: 'Trail Mix Fruit & Nut 200g — Bayara', category: 'snacks', price: 18.00, unit: 'pack', tags: ['nuts','fruit','healthy','snack'] },
  { barcode: '6291012120116', name: 'Chikki Peanut 200g — Haldiram', category: 'snacks', price: 9.50, unit: 'pack', tags: ['snack','indian','peanut','sweet'] },

  // ── FROZEN ────────────────────────────────────────────────────────────────
  { barcode: '6291013130101', name: 'Frozen Peas 500g — Bird\'s Eye', category: 'frozen', price: 9.00, unit: 'bag', tags: ['frozen','peas','vegetable','cooking'] },
  { barcode: '6291013130102', name: 'Frozen Mixed Veg 500g — Bird\'s Eye', category: 'frozen', price: 9.50, unit: 'bag', tags: ['frozen','vegetable','cooking','quick'] },
  { barcode: '6291013130103', name: 'Frozen French Fries 1kg — McCain', category: 'frozen', price: 14.50, unit: 'bag', tags: ['frozen','fries','potato','snack','quick'] },
  { barcode: '6291013130104', name: 'Frozen Chicken Nuggets 400g — Sadia', category: 'frozen', price: 18.00, unit: 'pack', tags: ['frozen','chicken','nuggets','halal','kids'] },
  { barcode: '6291013130105', name: 'Frozen Shrimp 500g — Bayara', category: 'frozen', price: 35.00, unit: 'bag', tags: ['frozen','shrimp','seafood','halal'] },
  { barcode: '6291013130106', name: 'Frozen Samosa 20pc — Kawan', category: 'frozen', price: 16.00, unit: 'pack', tags: ['frozen','samosa','indian','snack','halal'] },
  { barcode: '6291013130107', name: 'Frozen Paratha 5pc — Kawan', category: 'frozen', price: 12.00, unit: 'pack', tags: ['frozen','paratha','indian','breakfast'] },
  { barcode: '6291013130108', name: 'Frozen Pizza Margherita — Dr. Oetker', category: 'frozen', price: 22.00, unit: 'piece', tags: ['frozen','pizza','quick','dinner'] },
  { barcode: '6291013130109', name: 'Ice Cream Vanilla 1L — Almarai', category: 'frozen', price: 18.00, unit: 'litre', tags: ['ice_cream','frozen','dessert','sweet'] },
  { barcode: '6291013130110', name: 'Ice Cream Strawberry 1L — Almarai', category: 'frozen', price: 18.00, unit: 'litre', tags: ['ice_cream','frozen','dessert','sweet'] },
  { barcode: '6291013130111', name: 'Ube Ice Cream 500ml — Philippines Brand', category: 'frozen', price: 22.00, unit: 'tub', tags: ['ice_cream','frozen','ube','filipino','dessert'] },
  { barcode: '6291013130112', name: 'Frozen Falafel 400g — Al Kazaar', category: 'frozen', price: 14.50, unit: 'pack', tags: ['frozen','falafel','arabic','halal','vegan'] },

  // ── HOUSEHOLD & CLEANING ─────────────────────────────────────────────────
  { barcode: '6291014140101', name: 'Dish Soap 750ml — Fairy', category: 'household', price: 14.50, unit: 'bottle', tags: ['cleaning','dishwash','household'] },
  { barcode: '6291014140102', name: 'Dishwasher Tablets 30pc — Finish', category: 'household', price: 42.00, unit: 'box', tags: ['cleaning','dishwasher','household'] },
  { barcode: '6291014140103', name: 'Laundry Detergent 4kg — Ariel', category: 'household', price: 52.00, unit: 'box', tags: ['cleaning','laundry','household'] },
  { barcode: '6291014140104', name: 'Fabric Softener 1.5L — Downy', category: 'household', price: 24.00, unit: 'bottle', tags: ['cleaning','laundry','softener','household'] },
  { barcode: '6291014140105', name: 'All-Purpose Cleaner 500ml — Flash', category: 'household', price: 12.00, unit: 'bottle', tags: ['cleaning','floor','household'] },
  { barcode: '6291014140106', name: 'Toilet Cleaner 750ml — Domestos', category: 'household', price: 13.50, unit: 'bottle', tags: ['cleaning','toilet','household'] },
  { barcode: '6291014140107', name: 'Garbage Bags 50pc Large — Al Khair', category: 'household', price: 9.50, unit: 'pack', tags: ['household','garbage','bags','cleaning'] },
  { barcode: '6291014140108', name: 'Aluminum Foil 30m — Al Khair', category: 'household', price: 8.50, unit: 'roll', tags: ['household','kitchen','foil'] },
  { barcode: '6291014140109', name: 'Cling Wrap 30m — Al Khair', category: 'household', price: 8.00, unit: 'roll', tags: ['household','kitchen','wrap'] },
  { barcode: '6291014140110', name: 'Kitchen Paper Towels 3-roll — Plenty', category: 'household', price: 14.50, unit: 'pack', tags: ['household','paper','kitchen','towels'] },
  { barcode: '6291014140111', name: 'Toilet Paper 8-roll — Tempo', category: 'household', price: 18.50, unit: 'pack', tags: ['household','toilet_paper','bathroom'] },
  { barcode: '6291014140112', name: 'Tissue Facial 200pc — Tempo', category: 'household', price: 8.00, unit: 'box', tags: ['household','tissue','facial'] },
  { barcode: '6291014140113', name: 'Candles Scented 3pc — IKEA', category: 'household', price: 24.00, unit: 'pack', tags: ['household','candles','home','scent'] },
  { barcode: '6291014140114', name: 'Air Freshener Spray 300ml — Febreze', category: 'household', price: 18.00, unit: 'bottle', tags: ['household','air_freshener','home'] },
  { barcode: '6291014140115', name: 'Mosquito Repellent 200ml — Raid', category: 'household', price: 15.00, unit: 'can', tags: ['household','pest_control','insect'] },
  { barcode: '6291014140116', name: 'Sponge Scrubber 3pc — Scotch-Brite', category: 'household', price: 9.00, unit: 'pack', tags: ['household','cleaning','kitchen','scrubber'] },
  { barcode: '6291014140117', name: 'Rubber Gloves Medium — Vileda', category: 'household', price: 8.50, unit: 'pair', tags: ['household','cleaning','gloves','kitchen'] },
  { barcode: '6291014140118', name: 'Mop & Bucket Set — Vileda', category: 'household', price: 65.00, unit: 'set', tags: ['household','cleaning','mop','floor'] },
  { barcode: '6291014140119', name: 'Ziplock Bags 30pc — Glad', category: 'household', price: 12.00, unit: 'pack', tags: ['household','storage','food','ziplock'] },
  { barcode: '6291014140120', name: 'Food Container 3pc Set — Lock&Lock', category: 'household', price: 28.00, unit: 'set', tags: ['household','storage','container','kitchen'] },

  // ── PERSONAL CARE ────────────────────────────────────────────────────────
  { barcode: '6291015150101', name: 'Shampoo 400ml — Head & Shoulders', category: 'personal_care', price: 24.50, unit: 'bottle', tags: ['shampoo','hair','personal_care'] },
  { barcode: '6291015150102', name: 'Conditioner 400ml — Pantene', category: 'personal_care', price: 22.00, unit: 'bottle', tags: ['conditioner','hair','personal_care'] },
  { barcode: '6291015150103', name: 'Body Wash 500ml — Dove', category: 'personal_care', price: 19.50, unit: 'bottle', tags: ['body_wash','shower','personal_care'] },
  { barcode: '6291015150104', name: 'Soap Bar 6pc — Dove', category: 'personal_care', price: 18.00, unit: 'pack', tags: ['soap','personal_care','bath'] },
  { barcode: '6291015150105', name: 'Toothpaste 150g — Colgate', category: 'personal_care', price: 12.00, unit: 'tube', tags: ['toothpaste','dental','personal_care'] },
  { barcode: '6291015150106', name: 'Toothbrush Medium 4pc — Oral-B', category: 'personal_care', price: 16.50, unit: 'pack', tags: ['toothbrush','dental','personal_care'] },
  { barcode: '6291015150107', name: 'Deodorant Roll-On 50ml — Nivea', category: 'personal_care', price: 14.50, unit: 'bottle', tags: ['deodorant','personal_care'] },
  { barcode: '6291015150108', name: 'Moisturiser 200ml — Nivea', category: 'personal_care', price: 18.00, unit: 'bottle', tags: ['moisturiser','skin','personal_care'] },
  { barcode: '6291015150109', name: 'Sunscreen SPF50 100ml — Neutrogena', category: 'personal_care', price: 42.00, unit: 'bottle', tags: ['sunscreen','skin','personal_care','uae'] },
  { barcode: '6291015150110', name: 'Sanitary Pads 16pc — Always', category: 'personal_care', price: 18.50, unit: 'pack', tags: ['sanitary','personal_care','feminine'] },
  { barcode: '6291015150111', name: 'Razor 4pc — Gillette', category: 'personal_care', price: 22.00, unit: 'pack', tags: ['razor','shaving','personal_care'] },
  { barcode: '6291015150112', name: 'Hand Wash 500ml — Dettol', category: 'personal_care', price: 15.00, unit: 'bottle', tags: ['hand_wash','hygiene','personal_care'] },
  { barcode: '6291015150113', name: 'Coconut Oil Hair 200ml — Parachute', category: 'personal_care', price: 14.00, unit: 'bottle', tags: ['hair_oil','coconut','personal_care','indian'] },

  // ── BABY PRODUCTS ────────────────────────────────────────────────────────
  { barcode: '6291016160101', name: 'Baby Diapers S 44pc — Pampers', category: 'baby', price: 58.00, unit: 'pack', tags: ['diapers','baby','newborn','pampers'] },
  { barcode: '6291016160102', name: 'Baby Diapers M 40pc — Pampers', category: 'baby', price: 62.00, unit: 'pack', tags: ['diapers','baby','medium','pampers'] },
  { barcode: '6291016160103', name: 'Baby Diapers L 36pc — Huggies', category: 'baby', price: 65.00, unit: 'pack', tags: ['diapers','baby','large','huggies'] },
  { barcode: '6291016160104', name: 'Baby Wipes 80pc — Pampers', category: 'baby', price: 18.00, unit: 'pack', tags: ['wipes','baby','hygiene','pampers'] },
  { barcode: '6291016160105', name: 'Baby Formula Stage 1 400g — Nan', category: 'baby', price: 72.00, unit: 'can', tags: ['formula','baby','milk','newborn'] },
  { barcode: '6291016160106', name: 'Baby Food Puree 120g — Heinz', category: 'baby', price: 9.50, unit: 'jar', tags: ['baby_food','puree','weaning'] },
  { barcode: '6291016160107', name: 'Baby Cereal 250g — Nestle Cerelac', category: 'baby', price: 28.00, unit: 'box', tags: ['baby_food','cereal','weaning'] },
  { barcode: '6291016160108', name: 'Baby Shampoo 300ml — Johnson\'s', category: 'baby', price: 22.00, unit: 'bottle', tags: ['baby','shampoo','gentle','personal_care'] },
  { barcode: '6291016160109', name: 'Baby Body Lotion 300ml — Johnson\'s', category: 'baby', price: 20.00, unit: 'bottle', tags: ['baby','lotion','skin','personal_care'] },
  { barcode: '6291016160110', name: 'Nappy Cream 150g — Bepanthen', category: 'baby', price: 32.00, unit: 'tube', tags: ['baby','nappy','cream','rash'] },

  // ── ARABIC SPECIALTY ─────────────────────────────────────────────────────
  { barcode: '6291017170101', name: 'Knafeh Cheese 500g — Nabulsi', category: 'pantry', price: 45.00, unit: 'pack', tags: ['arabic','knafeh','dessert','cheese','sweet'] },
  { barcode: '6291017170102', name: 'Dates Khalas 1kg — Al Foah', category: 'pantry', price: 38.00, unit: 'box', tags: ['dates','arabic','halal','natural','gift'] },
  { barcode: '6291017170103', name: 'Dates Lulu 1kg — Al Foah', category: 'pantry', price: 32.00, unit: 'box', tags: ['dates','arabic','halal','natural'] },
  { barcode: '6291017170104', name: 'Grape Leaves Canned 400g — Cortas', category: 'pantry', price: 14.50, unit: 'can', tags: ['arabic','grape_leaves','warak_dawali','cooking'] },
  { barcode: '6291017170105', name: 'Hummus Ready-Made 400g — Al Waha', category: 'pantry', price: 12.50, unit: 'tub', tags: ['arabic','hummus','dip','ready'] },
  { barcode: '6291017170106', name: 'Baba Ganoush 300g — Al Waha', category: 'pantry', price: 13.00, unit: 'tub', tags: ['arabic','baba_ganoush','dip','eggplant','ready'] },
  { barcode: '6291017170107', name: 'Mujaddara Mix 500g — Sunwhite', category: 'pantry', price: 9.00, unit: 'pack', tags: ['arabic','lentil','onion','mujaddara'] },
  { barcode: '6291017170108', name: 'Qamar al-Din Apricot Paste 200g', category: 'pantry', price: 8.50, unit: 'pack', tags: ['arabic','apricot','ramadan','juice','dessert'] },
  { barcode: '6291017170109', name: 'Dibs Rumman (Pomegranate Molasses) 250ml', category: 'pantry', price: 12.00, unit: 'bottle', tags: ['arabic','pomegranate','molasses','cooking'] },
  { barcode: '6291017170110', name: 'Maamoul Date Cookies 500g — Al Waha', category: 'snacks', price: 28.00, unit: 'box', tags: ['arabic','maamoul','date','cookie','eid','sweet'] },
  { barcode: '6291017170111', name: 'Baklava Assorted 500g — Orient Sweet', category: 'snacks', price: 55.00, unit: 'box', tags: ['arabic','baklava','sweet','nut','pastry','gift'] },
  { barcode: '6291017170112', name: 'Vimto Cordial 710ml', category: 'beverages', price: 18.50, unit: 'bottle', tags: ['arabic','vimto','juice','ramadan','drink'] },
  { barcode: '6291017170113', name: 'Camel Milk 500ml — Camelicious', category: 'dairy_eggs', price: 22.00, unit: 'bottle', tags: ['milk','camel','arabic','halal','specialty'] },

  // ── INDIAN SPECIALTY ─────────────────────────────────────────────────────
  { barcode: '6291018180101', name: 'Idli Batter 1kg — ID Fresh', category: 'pantry', price: 14.00, unit: 'pack', tags: ['indian','idli','south_indian','breakfast','ready'] },
  { barcode: '6291018180102', name: 'Dosa Batter 1kg — ID Fresh', category: 'pantry', price: 14.00, unit: 'pack', tags: ['indian','dosa','south_indian','breakfast','ready'] },
  { barcode: '6291018180103', name: 'Rasam Powder 100g — MTR', category: 'pantry', price: 8.50, unit: 'pack', tags: ['indian','rasam','south_indian','spice'] },
  { barcode: '6291018180104', name: 'Sambar Powder 100g — MTR', category: 'pantry', price: 8.50, unit: 'pack', tags: ['indian','sambar','south_indian','spice'] },
  { barcode: '6291018180105', name: 'Tamarind Paste 200g — MTR', category: 'pantry', price: 7.50, unit: 'pack', tags: ['indian','tamarind','cooking','south_indian'] },
  { barcode: '6291018180106', name: 'Amul Ghee 500g — Amul', category: 'pantry', price: 28.00, unit: 'tin', tags: ['indian','ghee','butter','cooking','halal'] },
  { barcode: '6291018180107', name: 'Amul Ghee 1kg — Amul', category: 'pantry', price: 52.00, unit: 'tin', tags: ['indian','ghee','butter','cooking','halal'] },
  { barcode: '6291018180108', name: 'Coconut Chutney Mix 100g — MTR', category: 'pantry', price: 6.50, unit: 'pack', tags: ['indian','coconut','chutney','south_indian'] },
  { barcode: '6291018180109', name: 'Kerala Red Rice 5kg — Double Horse', category: 'pantry', price: 28.00, unit: 'bag', tags: ['rice','kerala','indian','red_rice','healthy'] },
  { barcode: '6291018180110', name: 'Poha / Flattened Rice 500g — Laxmi', category: 'pantry', price: 8.50, unit: 'pack', tags: ['indian','poha','breakfast','maharashtra'] },
  { barcode: '6291018180111', name: 'Murukku 200g — Haldiram', category: 'snacks', price: 10.00, unit: 'pack', tags: ['snack','indian','murukku','south_indian','crispy'] },
  { barcode: '6291018180112', name: 'Bhujia Sev 200g — Haldiram', category: 'snacks', price: 9.50, unit: 'pack', tags: ['snack','indian','bhujia','haldiram'] },
  { barcode: '6291018180113', name: 'Rasgulla 1kg — Haldiram', category: 'pantry', price: 22.00, unit: 'can', tags: ['indian','dessert','rasgulla','sweet'] },
  { barcode: '6291018180114', name: 'Gulab Jamun Mix 200g — MDH', category: 'pantry', price: 8.50, unit: 'pack', tags: ['indian','dessert','gulab_jamun','sweet','mix'] },

  // ── FILIPINO SPECIALTY ───────────────────────────────────────────────────
  { barcode: '6291019190101', name: 'Jasmine Rice 10kg — Sinandomeng', category: 'pantry', price: 58.00, unit: 'bag', tags: ['rice','filipino','sinandomeng','bulk'] },
  { barcode: '6291019190102', name: 'Bagoong Alamang 250g — Barrio Fiesta', category: 'pantry', price: 14.00, unit: 'jar', tags: ['filipino','bagoong','shrimp_paste','condiment'] },
  { barcode: '6291019190103', name: 'Vinegar 750ml — Datu Puti', category: 'pantry', price: 9.50, unit: 'bottle', tags: ['filipino','vinegar','adobo','cooking'] },
  { barcode: '6291019190104', name: 'Patis (Fish Sauce) 700ml — Rufina', category: 'pantry', price: 10.00, unit: 'bottle', tags: ['filipino','fish_sauce','patis','condiment'] },
  { barcode: '6291019190105', name: 'Banana Ketchup 330g — Jufran', category: 'pantry', price: 9.00, unit: 'bottle', tags: ['filipino','banana_ketchup','condiment','sweet'] },
  { barcode: '6291019190106', name: 'Ube Halaya Jam 340g — Goldilocks', category: 'pantry', price: 18.00, unit: 'jar', tags: ['filipino','ube','jam','purple_yam','dessert'] },
  { barcode: '6291019190107', name: 'Coco Jam 320g — Lady\'s Choice', category: 'pantry', price: 12.00, unit: 'jar', tags: ['filipino','coconut','jam','sweet','breakfast'] },
  { barcode: '6291019190108', name: 'Palitaw Mix 200g — White King', category: 'pantry', price: 9.50, unit: 'pack', tags: ['filipino','palitaw','dessert','sticky_rice'] },
  { barcode: '6291019190109', name: 'Bihon Rice Noodles 500g — Excellent', category: 'pantry', price: 10.50, unit: 'pack', tags: ['filipino','noodle','bihon','pancit'] },
  { barcode: '6291019190110', name: 'Canton Noodles 500g — Lucky Me', category: 'pantry', price: 10.00, unit: 'pack', tags: ['filipino','noodle','canton','pancit'] },
  { barcode: '6291019190111', name: 'Milo 1kg — Nestle', category: 'beverages', price: 32.00, unit: 'tin', tags: ['beverages','milo','chocolate','filipino','breakfast'] },
  { barcode: '6291019190112', name: 'Sky Flakes Crackers 250g — M.Y. San', category: 'snacks', price: 8.50, unit: 'pack', tags: ['filipino','crackers','sky_flakes','snack'] },

  // ── BREAKFAST STAPLES ────────────────────────────────────────────────────
  { barcode: '6291020200101', name: 'Corn Flakes 750g — Kellogg\'s', category: 'pantry', price: 22.00, unit: 'box', tags: ['cereal','breakfast','kids','cornflakes'] },
  { barcode: '6291020200102', name: 'Frosties 500g — Kellogg\'s', category: 'pantry', price: 19.00, unit: 'box', tags: ['cereal','breakfast','kids','sweet'] },
  { barcode: '6291020200103', name: 'Muesli 750g — Jordans', category: 'pantry', price: 28.00, unit: 'box', tags: ['cereal','breakfast','healthy','oats','fruit'] },
  { barcode: '6291020200104', name: 'Granola 400g — Jordans', category: 'pantry', price: 26.00, unit: 'pack', tags: ['cereal','breakfast','healthy','granola'] },
  { barcode: '6291020200105', name: 'Jam Strawberry 370g — Smucker\'s', category: 'pantry', price: 15.00, unit: 'jar', tags: ['jam','breakfast','spread','strawberry'] },
  { barcode: '6291020200106', name: 'Jam Apricot 370g — Smucker\'s', category: 'pantry', price: 15.00, unit: 'jar', tags: ['jam','breakfast','spread','apricot'] },
  { barcode: '6291020200107', name: 'Nutella Hazelnut Spread 400g', category: 'pantry', price: 22.00, unit: 'jar', tags: ['spread','breakfast','chocolate','hazelnut','sweet'] },
  { barcode: '6291020200108', name: 'Tahini Halawa 500g — Al Yaman', category: 'pantry', price: 18.00, unit: 'pack', tags: ['halawa','arabic','tahini','breakfast','sweet'] },
];

// ── Helper: keyword-based basket builder ─────────────────────────────────────

const INTENT_MAP = [
  // Arabic / Machboos
  { keywords: ['مچبوس','machboos','kabsa','mujaddara'], tags: ['rice','lamb','chicken','spice','coriander','onion','cinnamon','cardamom','baharat','tomato'] },
  // Biryani
  { keywords: ['biryani','biriyani','بريا','बिरयानी'], tags: ['basmati','mutton','chicken','saffron','biryani','onion','garam_masala','ghee','yoghurt','bay_leaf'] },
  // Filipino breakfast
  { keywords: ['sinangag','tocino','longanisa','tapsilog','bangus','pandesal','filipino breakfast'], tags: ['rice','filipino','breakfast','bangus','eggs','vinegar','garlic'] },
  // Indian breakfast
  { keywords: ['idli','dosa','sambar','vada','south indian breakfast'], tags: ['idli','dosa','sambar','coconut','breakfast','south_indian'] },
  // Weekly family groceries
  { keywords: ['weekly','family','week','أسبوع','familiy'], tags: ['milk','eggs','bread','rice','chicken','vegetable','oil','tomato','onion','basic'] },
  // Halal meat
  { keywords: ['halal meat','halal chicken','meat'], tags: ['halal','meat','chicken','lamb'] },
  // Salad
  { keywords: ['salad','سلطة'], tags: ['salad','tomato','cucumber','lettuce','lemon','olive'] },
  // Soup
  { keywords: ['soup','شوربة'], tags: ['soup','chicken','vegetable','lentil','onion','carrot','spice'] },
  // Cleaning
  { keywords: ['cleaning','clean','household','تنظيف'], tags: ['cleaning','household','detergent','dish'] },
  // Baby
  { keywords: ['baby','infant','newborn','طفل'], tags: ['baby','diapers','wipes','formula'] },
  // Breakfast general
  { keywords: ['breakfast','إفطار','सुबह का नाश्ता'], tags: ['breakfast','eggs','milk','bread','butter','jam','oats','tea'] },
  // Snacks
  { keywords: ['snack','crisps','chips','مقبلات'], tags: ['snacks','chips','nuts','cookies'] },
  // Ramadan
  { keywords: ['ramadan','رمضان','iftar','suhoor'], tags: ['dates','vimto','qamar','arabic','ramadan','bread','soup'] },
];

function pickItems(tags, catalog, count, usedBarcodes = new Set()) {
  const scored = catalog
    .filter(p => !usedBarcodes.has(p.barcode))
    .map(p => {
      const score = tags.reduce((s, t) => s + (p.tags.includes(t) ? 1 : 0), 0);
      return { ...p, score };
    })
    .filter(p => p.score > 0)
    .sort((a, b) => b.score - a.score || Math.random() - 0.5);
  return scored.slice(0, count);
}

function randomItems(catalog, count, usedBarcodes = new Set()) {
  const pool = catalog.filter(p => !usedBarcodes.has(p.barcode));
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function buildBasketFromMessage(message, dietaryPrefs = []) {
  const msg = message.toLowerCase();

  // Budget detection
  const budgetMatch = msg.match(/(\d+)\s*(aed|درهم|dhs)/);
  const budget = budgetMatch ? parseInt(budgetMatch[1]) : 350;

  // Detect intent
  let targetTags = [];
  for (const intent of INTENT_MAP) {
    if (intent.keywords.some(k => msg.includes(k))) {
      targetTags = [...targetTags, ...intent.tags];
    }
  }

  // Family size hint
  const familyMatch = msg.match(/(\d+)\s*(person|people|شخص|لـ|for\s+\d+)/);
  const familySize = familyMatch ? parseInt(familyMatch[1]) : 4;

  // Filter catalog by dietary prefs
  let pool = CATALOG;
  if (dietaryPrefs.includes('no_pork')) {
    pool = pool.filter(p => !p.tags.includes('pork'));
  }
  if (dietaryPrefs.includes('vegetarian') || dietaryPrefs.includes('vegan')) {
    pool = pool.filter(p => !['meat_poultry','seafood'].includes(p.category));
  }
  if (dietaryPrefs.includes('dairy_free')) {
    pool = pool.filter(p => p.category !== 'dairy_eggs');
  }
  if (dietaryPrefs.includes('gluten_free')) {
    pool = pool.filter(p => !p.category.includes('bakery') && !p.tags.includes('pasta'));
  }

  const used = new Set();
  let items = [];

  if (targetTags.length > 0) {
    const primary = pickItems(targetTags, pool, Math.min(12, 6 + Math.floor(familySize / 2)), used);
    primary.forEach(p => used.add(p.barcode));
    items = primary;
  }

  // Fill up to 8-14 items with random picks
  const desired = Math.min(14, 8 + Math.floor(familySize / 2));
  if (items.length < desired) {
    const fillers = randomItems(pool, desired - items.length, used);
    items = [...items, ...fillers];
  }

  // Apply quantity based on family size multiplier
  const basket = items.map(item => ({
    product_name: item.name,
    barcode: item.barcode,
    unit: item.unit,
    quantity: Math.max(1, Math.round((Math.random() > 0.7 ? 2 : 1) * (familySize >= 6 ? 2 : 1))),
    price: item.price,
    is_substitution: false,
  }));

  // Cap at budget
  let total = 0;
  const capped = [];
  for (const item of basket) {
    if (total + item.price * item.quantity <= budget * 1.1) {
      capped.push(item);
      total += item.price * item.quantity;
    }
  }

  // Maybe add a substitution item
  const subCandidates = pool.filter(p => !used.has(p.barcode) && p.category === 'dairy_eggs').slice(0, 5);
  let substitution = null;
  if (subCandidates.length >= 2) {
    const orig = subCandidates[0];
    const sub = subCandidates[1];
    substitution = {
      original: { name: orig.name, price: orig.price },
      substitute: { name: sub.name, price: sub.price },
    };
  }

  return { basket: capped.length > 0 ? capped : basket.slice(0, 8), budget, substitution };
}