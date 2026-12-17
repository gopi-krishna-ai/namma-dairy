const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Pure Picks — Raw Meat, Poultry & Dairy database...');

  const isProd = process.env.NODE_ENV === 'production';
  const rawAdminPass = process.env.INITIAL_ADMIN_PASSWORD;
  if (isProd && !rawAdminPass) {
    throw new Error(
      'CRITICAL SECURITY ERROR: INITIAL_ADMIN_PASSWORD environment variable must be set in production!'
    );
  }
  const adminPassword = await bcrypt.hash(rawAdminPass || 'PurePicks@Admin2026!', 12);
  const customerPassword = await bcrypt.hash(process.env.DEMO_CUSTOMER_PASSWORD || 'Customer@2026!', 10);

  // Clean transactional + catalog tables to keep seeded storefront 100% consistent
  await prisma.cartItem.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  // 1. Upsert Admin & Sample Customer Users
  await prisma.user.upsert({
    where: { email: process.env.INITIAL_ADMIN_EMAIL || 'admin@purepicks.com' },
    update: {
      password: adminPassword,
      role: 'ADMIN',
      isEmailVerified: true,
    },
    create: {
      name: 'Pure Picks Store Admin',
      email: process.env.INITIAL_ADMIN_EMAIL || 'admin@purepicks.com',
      phone: '+919876543210',
      password: adminPassword,
      role: 'ADMIN',
      isEmailVerified: true,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: 'ramesh@purepicks.com' },
    update: {
      isEmailVerified: true,
    },
    create: {
      name: 'Ramesh Kumar',
      email: 'ramesh@purepicks.com',
      phone: '+919845011223',
      password: customerPassword,
      role: 'CUSTOMER',
      isEmailVerified: true,
    },
  });

  await prisma.address.deleteMany({ where: { userId: customer.id } });
  const defaultAddress = await prisma.address.create({
    data: {
      userId: customer.id,
      tag: 'Home',
      recipientName: 'Ramesh Kumar',
      phone: '+91 98450 11223',
      houseNumber: '42, Green Meadows',
      street: '12th Main Road, Indiranagar',
      area: 'Indiranagar',
      city: 'Bengaluru',
      pincode: '560038',
      isDefault: true,
    },
  });

  // 2. Create 3 Core Farm & Butcher Categories
  const dairyCat = await prisma.category.create({
    data: {
      name: 'Pure Milk & Dairy',
      slug: 'fresh-milk-dairy',
      description: 'Raw unadulterated cow milk, A2 Gir milk, buffalo milk, bilona ghee & artisanal paneer.',
      image: '/images/banners/cat-dairy.jpg',
      icon: '🥛',
      orderIndex: 1,
    },
  });

  const chickenCat = await prisma.category.create({
    data: {
      name: 'Fresh, Tender & Country Chicken',
      slug: 'fresh-chicken',
      description: 'Antibiotic-free Fresh Chicken, Tender Chicken & Free-Range Pure Nati raw cuts.',
      image: '/images/banners/cat-chicken.jpg',
      icon: '🍗',
      orderIndex: 2,
    },
  });

  const muttonCat = await prisma.category.create({
    data: {
      name: 'Raw Goat Mutton',
      slug: 'fresh-meat',
      description: 'Pasture-fed tender young goat curry cuts, biryani cuts, shoulder chops & soup bones.',
      image: '/images/banners/cat-mutton.jpg',
      icon: '🥩',
      orderIndex: 3,
    },
  });

  // 3. Seed All 29 Strictly Raw Products (Zero cooked food items!)
  const standardChickenWeights = JSON.stringify(['500g', '1 kg', '2 kg']);
  const muttonWeights = JSON.stringify(['500g', '1 kg', '2 kg']);

  const products = [
    // ======================== MILK & PURE DAIRY (6) ========================
    {
      name: 'Farm Fresh Whole Cow Milk',
      slug: 'namma-farm-fresh-cow-milk',
      description: '100% pure, unadulterated raw whole cow milk chilled at 4°C and delivered in sealed glass bottles within hours of milking.',
      categoryId: dairyCat.id,
      image: '/images/products/cow-milk-fresh.jpg',
      badge: 'Morning Harvest',
      basePrice: 72.0,
      unit: 'litre',
      optionsJson: JSON.stringify(['500ml', '1 Litre', '2 Litres']),
      cuttingOptionsJson: null,
      stockQuantity: 180,
      isFeatured: true,
    },
    {
      name: 'A2 Desi Gir Cow Milk',
      slug: 'a2-desi-gir-cow-milk',
      description: 'Single-origin A2 protein milk from grass-fed Desi Gir cows raised on pesticide-free green fodder around Kanakapura farms.',
      categoryId: dairyCat.id,
      image: '/images/products/a2-gir-cow-milk.jpg',
      badge: '100% A2 Protein',
      basePrice: 98.0,
      unit: 'litre',
      optionsJson: JSON.stringify(['500ml', '1 Litre', '2 Litres']),
      cuttingOptionsJson: null,
      stockQuantity: 110,
      isFeatured: true,
    },
    {
      name: 'Rich Cream Buffalo Milk',
      slug: 'fresh-cream-buffalo-milk',
      description: 'Full-cream natural buffalo milk with rich malai layer (7%+ fat), ideal for thick homemade curd, paneer, and traditional sweets.',
      categoryId: dairyCat.id,
      image: '/images/products/buffalo-milk-fresh.jpg',
      badge: 'Full Cream 7%+',
      basePrice: 86.0,
      unit: 'litre',
      optionsJson: JSON.stringify(['500ml', '1 Litre', '2 Litres']),
      cuttingOptionsJson: null,
      stockQuantity: 95,
      isFeatured: false,
    },
    {
      name: 'A2 Vedic Bilona Desi Cow Ghee',
      slug: 'cultured-vedic-bilona-ghee',
      description: 'Small-batch granular ghee hand-churned from cultured A2 whole curd butter using traditional wooden bilona paddles.',
      categoryId: dairyCat.id,
      image: '/images/products/bilona-desi-ghee.jpg',
      badge: 'Vedic Bilona',
      basePrice: 1450.0,
      unit: 'litre',
      optionsJson: JSON.stringify(['250ml', '500ml', '1 Litre']),
      cuttingOptionsJson: null,
      stockQuantity: 60,
      isFeatured: true,
    },
    {
      name: 'Fresh Uncooked Farm Malai Paneer',
      slug: 'farm-fresh-malai-paneer',
      description: 'Soft, moist raw malai paneer cubes set from pure whole cow milk using lemon extract — zero starch, preservatives, or citric acid.',
      categoryId: dairyCat.id,
      image: '/images/products/fresh-malai-paneer.jpg',
      badge: 'Zero Preservatives',
      basePrice: 480.0,
      unit: 'kg',
      optionsJson: JSON.stringify(['250g', '500g', '1 kg']),
      cuttingOptionsJson: null,
      stockQuantity: 75,
      isFeatured: false,
    },
    {
      name: 'Clay-Pot Set Thick Farm Curd (Dahi)',
      slug: 'natural-thick-curd-dahi',
      description: 'Slow-cultured probiotic curd naturally set in seasoned earthen pots from full-cream farm milk for firm creamy slices.',
      categoryId: dairyCat.id,
      image: '/images/products/thick-farm-curd.jpg',
      badge: 'Live Probiotic',
      basePrice: 120.0,
      unit: 'kg',
      optionsJson: JSON.stringify(['500g', '1 kg', '2 kg']),
      cuttingOptionsJson: null,
      stockQuantity: 90,
      isFeatured: false,
    },

    // ======================== 2. FRESH CHICKEN (6 CUTS) ========================
    {
      name: 'Fresh Chicken — Skinless Curry Cut',
      slug: 'fresh-chicken-skinless-curry-cut',
      description: 'Farm-raised antibiotic-free chicken trimmed skinless and hygienically portioned into juicy curry-ready bone-in pieces.',
      categoryId: chickenCat.id,
      image: '/images/products/fresh-chicken-skinless-curry-cut.jpg',
      badge: 'Fresh Chicken',
      basePrice: 250.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Standard Curry Cut (12-14 pcs)', 'Small Homestyle Pieces (16-18 pcs)', 'Large Biryani Cut']),
      stockQuantity: 120,
      isFeatured: true,
    },
    {
      name: 'Fresh Chicken — With Skin (Quarters)',
      slug: 'fresh-chicken-with-skin',
      description: 'Fresh raw whole skin-on chicken leg & thigh quarters packed with natural moisture for crispy roasting, grilling, and slow braising.',
      categoryId: chickenCat.id,
      image: '/images/products/fresh-chicken-with-skin.jpg',
      badge: 'Fresh Chicken',
      basePrice: 230.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Whole Quarters (Skin-On)', 'Curry Pieces (With Skin)', 'Tandoor Slit Cuts']),
      stockQuantity: 85,
      isFeatured: false,
    },
    {
      name: 'Fresh Chicken — Whole Leg',
      slug: 'fresh-chicken-whole-leg',
      description: 'Raw single-piece drumstick-and-thigh attached whole chicken legs trimmed clean and ready for tandoor, baking, or pan-roasting.',
      categoryId: chickenCat.id,
      image: '/images/products/fresh-chicken-whole-leg.jpg',
      badge: 'Fresh Chicken',
      basePrice: 295.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Whole Leg (Skin-On)', 'Whole Leg (Skinless)', 'Halved Thigh & Drumstick']),
      stockQuantity: 70,
      isFeatured: false,
    },
    {
      name: 'Fresh Chicken — Drumsticks With Skin',
      slug: 'fresh-chicken-drumsticks-with-skin',
      description: 'Uniform, meaty raw chicken drumsticks (tangdi) with crisp outer skin left intact for oven baking, grilling, or dry masala fries.',
      categoryId: chickenCat.id,
      image: '/images/products/fresh-chicken-drumsticks-with-skin.jpg',
      badge: 'Fresh Chicken',
      basePrice: 290.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Whole Drumsticks (With Skin)', 'Scored Tangdi Cuts', 'Skinless Drumsticks']),
      stockQuantity: 75,
      isFeatured: false,
    },
    {
      name: 'Fresh Chicken — Boneless Breast Fillets',
      slug: 'fresh-chicken-boneless',
      description: '100% hand-trimmed skinless & boneless chicken breast fillets with zero tendon or excess fat — high-protein everyday raw cut.',
      categoryId: chickenCat.id,
      image: '/images/products/fresh-chicken-boneless.jpg',
      badge: 'High Protein • Zero Bone',
      basePrice: 350.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Whole Breast Fillets', 'Tikka Cubes (2cm)', 'Stir-Fry Strips']),
      stockQuantity: 95,
      isFeatured: true,
    },
    {
      name: 'Fresh Chicken — Classic Curry Cut (With Skin)',
      slug: 'fresh-chicken-curry-cut',
      description: 'Balanced raw mix of bone-in breast, thigh, wing & drumstick portions with skin for rich coastal curries and homestyle gravies.',
      categoryId: chickenCat.id,
      image: '/images/products/fresh-chicken-curry-cut.jpg',
      badge: 'Fresh Chicken',
      basePrice: 235.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Medium Curry Cut (With Skin)', 'Small Masala Pieces']),
      stockQuantity: 80,
      isFeatured: false,
    },

    // ======================== 3. TENDER CHICKEN (6 CUTS) ========================
    {
      name: 'Tender Chicken — With Skin',
      slug: 'tender-chicken-with-skin',
      description: 'Young pasture-raised tender chicken quarters with delicate thin skin that cooks quickly into melt-in-mouth roasts and stews.',
      categoryId: chickenCat.id,
      image: '/images/products/tender-chicken-with-skin.jpg',
      badge: 'Tender Spring Cut',
      basePrice: 265.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Whole Quarters (With Skin)', 'Split Curry Cuts (With Skin)']),
      stockQuantity: 65,
      isFeatured: false,
    },
    {
      name: 'Tender Chicken — Skinless Curry Cut',
      slug: 'tender-chicken-skinless-curry-cut',
      description: 'Ultra-soft, fast-cooking young broiler pieces hand-cleaned skinless for velvety butter chicken, korma, and mild family curries.',
      categoryId: chickenCat.id,
      image: '/images/products/tender-chicken-skinless-curry-cut.jpg',
      badge: 'Tender Chicken • Best Seller',
      basePrice: 280.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Small Tender Curry Cut', 'Medium Gravy Cut', 'Leg-Only Skinless Mix']),
      stockQuantity: 110,
      isFeatured: true,
    },
    {
      name: 'Tender Chicken — Boneless Breast',
      slug: 'tender-chicken-boneless',
      description: 'Softest whole-muscle tender chicken breast halves trimmed cleanly — cooks evenly in 8 minutes without drying out.',
      categoryId: chickenCat.id,
      image: '/images/products/tender-chicken-boneless.jpg',
      badge: 'Tender Boneless',
      basePrice: 375.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Whole Tender Fillets', 'Bite-Size Tikka Cubes', 'Butterfly Steaks']),
      stockQuantity: 70,
      isFeatured: false,
    },
    {
      name: 'Tender Chicken — Drumsticks',
      slug: 'tender-chicken-drumsticks',
      description: 'Plump, succulent raw tender chicken drumsticks cleaned and trimmed at the knuckle for juiciest kebabs and fry-ups.',
      categoryId: chickenCat.id,
      image: '/images/products/tender-chicken-drumsticks.jpg',
      badge: 'Tender Chicken',
      basePrice: 315.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Whole Tangdi Drumsticks', 'Lollipop Cut', 'Lightly Scored for Marinade']),
      stockQuantity: 65,
      isFeatured: false,
    },
    {
      name: 'Tender Chicken — Whole Leg',
      slug: 'tender-chicken-whole-leg',
      description: 'Softest dark-meat whole chicken legs combining drumstick and thigh on the bone for succulent roasting and pressure cooking.',
      categoryId: chickenCat.id,
      image: '/images/products/tender-chicken-whole-leg.jpg',
      badge: 'Tender Chicken',
      basePrice: 310.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Whole Leg (Skin-On)', 'Whole Leg (Skinless)']),
      stockQuantity: 60,
      isFeatured: false,
    },
    {
      name: 'Tender Chicken — Curry Cut (Bone-In)',
      slug: 'tender-chicken-curry-cut',
      description: 'All-in young bird curry mix cleanly cut with bones to impart deep rich flavour into pulav, sukka, and Sunday curries.',
      categoryId: chickenCat.id,
      image: '/images/products/tender-chicken-curry-cut.jpg',
      badge: 'Tender Chicken',
      basePrice: 260.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Homestyle Curry Cut', 'Large Biryani Pieces']),
      stockQuantity: 75,
      isFeatured: false,
    },

    // ======================== COUNTRY & PURE NATI CHICKEN (5 CUTS) ========================
    {
      name: 'Country Cross — Skinless Curry Cut',
      slug: 'country-cross-skinless-curry-cut',
      description: 'Semi free-range country crossbird meat combining richer rural depth with faster tenderness, completely skinless and cleaned.',
      categoryId: chickenCat.id,
      image: '/images/products/country-cross-skinless-curry-cut.jpg',
      badge: 'Country Cross',
      basePrice: 410.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Small Curry Cut (Skinless)', 'Medium Biryani Cut']),
      stockQuantity: 55,
      isFeatured: false,
    },
    {
      name: 'Country Cross — With Skin Curry Cut',
      slug: 'country-cross-with-skin-curry-cut',
      description: 'Traditional turmeric-cleaned Country Cross curry cuts with natural fat and firm outer skin for deeply aromatic rustic gravies.',
      categoryId: chickenCat.id,
      image: '/images/products/country-cross-with-skin-curry-cut.jpg',
      badge: 'Country Cross',
      basePrice: 395.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Village Style Curry Cut (With Skin)', 'Pepper Dry Cut']),
      stockQuantity: 50,
      isFeatured: false,
    },
    {
      name: 'Pure Nati — Classic Curry Cut',
      slug: 'pure-nati-curry-cut',
      description: 'Authentic backyard free-range Desi Nati Koli — dark, lean, deeply flavorful bone-in cuts prized for traditional Karnataka Nati Chicken Saaru.',
      categoryId: chickenCat.id,
      image: '/images/products/pure-nati-curry-cut.jpg',
      badge: '100% Pure Nati Koli',
      basePrice: 540.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Traditional Nati Saaru Cut', 'Turmeric Singed Small Cut']),
      stockQuantity: 45,
      isFeatured: true,
    },
    {
      name: 'Pure Nati — Skinless Curry Cut',
      slug: 'pure-nati-skinless-curry-cut',
      description: 'Slow-grown indigenous free-range Nati chicken cleanly dressed skinless for wholesome lean protein with unmistakable earthy taste.',
      categoryId: chickenCat.id,
      image: '/images/products/pure-nati-skinless-curry-cut.jpg',
      badge: 'Pure Nati • Skinless',
      basePrice: 575.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['Skinless Nati Curry Pieces', 'Pepper Masala Small Pieces']),
      stockQuantity: 40,
      isFeatured: false,
    },
    {
      name: 'Pure Nati — With Skin Curry Cut',
      slug: 'pure-nati-with-skin-curry-cut',
      description: 'Village-style flame-singed and turmeric-washed Pure Nati chicken with skin attached for authentic celebratory pulav and Ragi Mudde meals.',
      categoryId: chickenCat.id,
      image: '/images/products/pure-nati-with-skin-curry-cut.jpg',
      badge: 'Turmeric Singed Nati',
      basePrice: 530.0,
      unit: 'kg',
      optionsJson: standardChickenWeights,
      cuttingOptionsJson: JSON.stringify(['With Skin Traditional Cut', 'Medium Celebration Cut']),
      stockQuantity: 45,
      isFeatured: false,
    },

    // ======================== MINCE & FARM EGGS (2) ========================
    {
      name: 'Fresh Chicken Keema (Finely Minced Breast)',
      slug: 'fresh-chicken-keema-mince',
      description: 'Freshly ground lean chicken breast & thigh meat with zero fillers or added water — perfect raw keema for parathas, cutlets, and koftas.',
      categoryId: chickenCat.id,
      image: '/images/products/fresh-chicken-keema-mince.jpg',
      badge: 'Freshly Minced',
      basePrice: 365.0,
      unit: 'kg',
      optionsJson: JSON.stringify(['500g', '1 kg']),
      cuttingOptionsJson: JSON.stringify(['Fine Smooth Mince', 'Coarse Textured Keema']),
      stockQuantity: 60,
      isFeatured: false,
    },
    {
      name: 'Free-Range Farm Country Eggs (Desi)',
      slug: 'farm-fresh-country-eggs',
      description: 'Naturally laid free-range eggs from forage-fed hens featuring firm shells and vibrant deep-orange nutrient-dense yolks.',
      categoryId: chickenCat.id,
      image: '/images/products/farm-fresh-country-eggs.jpg',
      badge: 'Cage-Free Desi',
      basePrice: 120.0,
      unit: 'pack',
      optionsJson: JSON.stringify(['10 Eggs Fresh Pack']),
      cuttingOptionsJson: null,
      stockQuantity: 100,
      isFeatured: false,
    },

    // ======================== RAW GOAT MUTTON (4) ========================
    {
      name: 'Tender Goat Mutton — Curry Cut (Bone-In)',
      slug: 'premium-goat-mutton-curry-cut',
      description: 'Pasture-fed young Bannur-belt goat shoulder, rib & leg cubes freshly butchered chilled — clean pink raw meat with ideal bone-to-meat ratio.',
      categoryId: muttonCat.id,
      image: '/images/products/goat-mutton-curry-cut.jpg',
      badge: 'Pasture-Fed Goat',
      basePrice: 860.0,
      unit: 'kg',
      optionsJson: muttonWeights,
      cuttingOptionsJson: JSON.stringify(['Standard Curry Cut (Medium)', 'Small Homestyle Pieces', 'Shoulder-Heavy Mix']),
      stockQuantity: 65,
      isFeatured: true,
    },
    {
      name: 'Goat Mutton — Royal Biryani Cut',
      slug: 'goat-mutton-biryani-cut',
      description: 'Selected larger bone-in goat rib, front-leg shank & shoulder blocks crafted to hold texture cleanly through slow dum biryani cooking.',
      categoryId: muttonCat.id,
      image: '/images/products/mutton-biryani-cut.jpg',
      badge: 'Dum Biryani Cut',
      basePrice: 920.0,
      unit: 'kg',
      optionsJson: muttonWeights,
      cuttingOptionsJson: JSON.stringify(['Large Bone-In Biryani Cut', 'Medium Dum Pieces']),
      stockQuantity: 50,
      isFeatured: false,
    },
    {
      name: 'Raw Goat Chops & Prime Shoulder Cut',
      slug: 'mutton-prime-shoulder-chops',
      description: 'Thick raw marbled butcher-trimmed red meat chops and bone-in steaks cut fresh daily for pan-searing, pepper chops, and slow roasts.',
      categoryId: muttonCat.id,
      image: '/images/products/lamb-mutton-shoulder-chop.jpg',
      badge: 'Prime Raw Cut',
      basePrice: 950.0,
      unit: 'kg',
      optionsJson: muttonWeights,
      cuttingOptionsJson: JSON.stringify(['Thick Bone-In Chops', 'Diced Boneless Cubes']),
      stockQuantity: 40,
      isFeatured: false,
    },
    {
      name: 'Fresh Marrow & Soup Bones (Nalli / Paya)',
      slug: 'mutton-marrow-soup-bones',
      description: 'Cleanly sawed raw femur marrow bones & shank joints rich in natural bone marrow and collagen for healing broths, shorba, and paya.',
      categoryId: muttonCat.id,
      image: '/images/products/mutton-soup-marrow-bones.jpg',
      badge: 'Marrow Broth Cut',
      basePrice: 440.0,
      unit: 'kg',
      optionsJson: JSON.stringify(['500g', '1 kg']),
      cuttingOptionsJson: JSON.stringify(['Cross-Cut Marrow Rounds', 'Split Broth & Paya Bones']),
      stockQuantity: 45,
      isFeatured: false,
    },
  ];

  const createdProducts = {};
  for (const prod of products) {
    const created = await prisma.product.create({ data: prod });
    createdProducts[prod.slug] = created;
  }

  // 4. Create Sample Delivered Order for Demo Customer
  const milkProd = createdProducts['namma-farm-fresh-cow-milk'];
  const chickenProd = createdProducts['fresh-chicken-skinless-curry-cut'];

  await prisma.order.create({
    data: {
      orderNumber: 'ND-2026-7842',
      userId: customer.id,
      status: 'DELIVERED',
      paymentMethod: 'ONLINE',
      paymentStatus: 'PAID',
      deliverySlot: 'Early Morning (6:00 AM - 8:00 AM)',
      deliveryDate: 'Today',
      subtotal: 394.0,
      deliveryFee: 0.0,
      discount: 0.0,
      totalAmount: 394.0,
      deliveryAddress: JSON.stringify(defaultAddress),
      inventoryReserved: true,
      inventoryRestored: false,
      items: {
        create: [
          {
            productId: milkProd.id,
            productName: milkProd.name,
            productImage: milkProd.image,
            unit: milkProd.unit,
            quantity: 2,
            selectedWeight: '1 Litre',
            unitPrice: 72.0,
            totalPrice: 144.0,
          },
          {
            productId: chickenProd.id,
            productName: chickenProd.name,
            productImage: chickenProd.image,
            unit: chickenProd.unit,
            quantity: 1,
            selectedWeight: '1 kg',
            selectedCut: 'Standard Curry Cut (12-14 pcs)',
            unitPrice: 250.0,
            totalPrice: 250.0,
          },
        ],
      },
    },
  });

  console.log(`Seed complete! Created 3 categories and ${products.length} strictly raw products.`);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
