require("dotenv").config({
  path: require("path").join(__dirname, "../../.env"),
});
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const Category = require("../models/Category");
const Product = require("../models/Product");
const Inventory = require("../models/Inventory");
const Order = require("../models/Order");
const Review = require("../models/Review");

const MONGODB_URI = process.env.MONGODB_URI;

const seed = async () => {
  await mongoose.connect(MONGODB_URI, { dbName: "drukbazaar" });
  console.log("Connected to MongoDB");

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Inventory.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({}),
  ]);
  console.log("Cleared existing data");

  // ── Categories ──────────────────────────────────────
  const categories = await Category.insertMany([
    {
      name: "Electronics",
      slug: "electronics",
      description: "Gadgets and devices",
    },
    {
      name: "Traditional Textiles",
      slug: "traditional-textiles",
      description: "Bhutanese handwoven fabrics",
    },
    {
      name: "Food & Beverages",
      slug: "food-beverages",
      description: "Local Bhutanese food products",
    },
    {
      name: "Books",
      slug: "books",
      description: "Educational and cultural books",
    },
    {
      name: "Home & Living",
      slug: "home-living",
      description: "Furniture and home decor",
    },
    {
      name: "Handicrafts",
      slug: "handicrafts",
      description: "Traditional Bhutanese crafts",
    },
  ]);
  console.log(`Created ${categories.length} categories`);

  // ── Users ────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash("password123", 12);

  const users = await User.insertMany([
    {
      name: "Admin DrukBazaar",
      email: "admin@drukbazaar.bt",
      password: hashedPassword,
      role: "admin",
      addresses: [
        {
          label: "Office",
          street: "Norzin Lam",
          city: "Thimphu",
          dzongkhag: "Thimphu",
          isDefault: true,
        },
      ],
    },
    {
      name: "Tshering Dorji",
      email: "tshering@seller.bt",
      password: hashedPassword,
      role: "seller",
      addresses: [
        {
          label: "Shop",
          street: "Chang Lam",
          city: "Thimphu",
          dzongkhag: "Thimphu",
          isDefault: true,
        },
      ],
    },
    {
      name: "Karma Wangchuk",
      email: "karma@seller.bt",
      password: hashedPassword,
      role: "seller",
      addresses: [
        {
          label: "Shop",
          street: "Phuentsholing Main Road",
          city: "Phuentsholing",
          dzongkhag: "Chukha",
          isDefault: true,
        },
      ],
    },
    {
      name: "Pema Lhamo",
      email: "pema@customer.bt",
      password: hashedPassword,
      role: "customer",
      addresses: [
        {
          label: "Home",
          street: "Babesa",
          city: "Thimphu",
          dzongkhag: "Thimphu",
          isDefault: true,
        },
      ],
    },
    {
      name: "Sonam Choden",
      email: "sonam@customer.bt",
      password: hashedPassword,
      role: "customer",
      addresses: [
        {
          label: "Home",
          street: "Kelki",
          city: "Thimphu",
          dzongkhag: "Thimphu",
          isDefault: true,
        },
      ],
    },
    {
      name: "Rinchen Wangdi",
      email: "rinchen@customer.bt",
      password: hashedPassword,
      role: "customer",
      addresses: [
        {
          label: "Home",
          street: "Gelephu Town",
          city: "Gelephu",
          dzongkhag: "Sarpang",
          isDefault: true,
        },
      ],
    },
    {
      name: "Dechen Zangmo",
      email: "dechen@customer.bt",
      password: hashedPassword,
      role: "customer",
      addresses: [
        {
          label: "Home",
          street: "Punakha Dzong Road",
          city: "Punakha",
          dzongkhag: "Punakha",
          isDefault: true,
        },
      ],
    },
    {
      name: "Ugyen Namgay",
      email: "ugyen@customer.bt",
      password: hashedPassword,
      role: "customer",
      addresses: [
        {
          label: "Home",
          street: "Trashigang Town",
          city: "Trashigang",
          dzongkhag: "Trashigang",
          isDefault: true,
        },
      ],
    },
    {
      name: "Tenzin Norbu",
      email: "tenzin@customer.bt",
      password: hashedPassword,
      role: "customer",
      addresses: [
        {
          label: "Home",
          street: "Wangdue Town",
          city: "Wangdue",
          dzongkhag: "Wangdue Phodrang",
          isDefault: true,
        },
      ],
    },
    {
      name: "Yangchen Dolma",
      email: "yangchen@customer.bt",
      password: hashedPassword,
      role: "customer",
      addresses: [
        {
          label: "Home",
          street: "Samdrup Jongkhar",
          city: "Samdrup Jongkhar",
          dzongkhag: "Samdrup Jongkhar",
          isDefault: true,
        },
      ],
    },
  ]);
  console.log(`Created ${users.length} users`);

  const seller1 = users[1];
  const seller2 = users[2];
  const electronics = categories[0];
  const textiles = categories[1];
  const food = categories[2];
  const books = categories[3];
  const home = categories[4];
  const handicrafts = categories[5];

  // ── Products ─────────────────────────────────────────
  const productsData = [
    // Electronics (with laptop-specific attributes)
    {
      name: "Lenovo ThinkPad E14",
      slug: "lenovo-thinkpad-e14",
      description:
        "Reliable business laptop ideal for students and professionals in Bhutan",
      price: 45000,
      category: electronics._id,
      seller: seller1._id,
      images: ["thinkpad.jpg"],
      attributes: {
        ram: "8GB",
        storage: "512GB SSD",
        processor: "Intel i5",
        display: "14 inch",
      },
      tags: ["laptop", "electronics", "lenovo", "thinkpad"],
      isFeatured: true,
    },
    {
      name: "Samsung Galaxy A55",
      slug: "samsung-galaxy-a55",
      description:
        "Mid-range smartphone with excellent camera for everyday use",
      price: 28000,
      category: electronics._id,
      seller: seller1._id,
      images: ["galaxy-a55.jpg"],
      attributes: {
        ram: "8GB",
        storage: "256GB",
        camera: "50MP",
        battery: "5000mAh",
      },
      tags: ["smartphone", "samsung", "electronics", "mobile"],
    },
    {
      name: "Xiaomi Redmi Note 13",
      slug: "xiaomi-redmi-note-13",
      description: "Budget-friendly smartphone with large display",
      price: 18000,
      category: electronics._id,
      seller: seller2._id,
      images: ["redmi-note13.jpg"],
      attributes: {
        ram: "6GB",
        storage: "128GB",
        camera: "108MP",
        battery: "5100mAh",
      },
      tags: ["smartphone", "xiaomi", "electronics", "budget"],
    },
    {
      name: "HP LaserJet Printer",
      slug: "hp-laserjet-printer",
      description: "Compact laser printer for home and office use",
      price: 22000,
      category: electronics._id,
      seller: seller1._id,
      images: ["hp-printer.jpg"],
      attributes: {
        type: "Laser",
        connectivity: "WiFi + USB",
        ppm: "20 pages/min",
      },
      tags: ["printer", "hp", "electronics", "office"],
    },
    {
      name: "Sony WH-1000XM5 Headphones",
      slug: "sony-wh1000xm5",
      description: "Premium noise-cancelling wireless headphones",
      price: 35000,
      category: electronics._id,
      seller: seller2._id,
      images: ["sony-headphones.jpg"],
      attributes: {
        type: "Over-ear",
        connectivity: "Bluetooth 5.2",
        batteryLife: "30 hours",
        noiseCancelling: true,
      },
      tags: ["headphones", "sony", "electronics", "audio"],
    },
    {
      name: "Dell 24-inch Monitor",
      slug: "dell-24-monitor",
      description: "Full HD IPS monitor for work and entertainment",
      price: 32000,
      category: electronics._id,
      seller: seller1._id,
      images: ["dell-monitor.jpg"],
      attributes: {
        resolution: "1920x1080",
        panelType: "IPS",
        refreshRate: "75Hz",
        ports: "HDMI, VGA",
      },
      tags: ["monitor", "dell", "electronics", "display"],
    },
    {
      name: "Logitech MX Master 3 Mouse",
      slug: "logitech-mx-master-3",
      description: "Ergonomic wireless mouse for productivity",
      price: 9500,
      category: electronics._id,
      seller: seller2._id,
      images: ["logitech-mouse.jpg"],
      attributes: {
        connectivity: "Bluetooth + USB",
        dpi: "8000",
        buttons: 7,
        battery: "Rechargeable",
      },
      tags: ["mouse", "logitech", "electronics", "accessories"],
    },
    {
      name: "Apple MacBook Air M2",
      slug: "apple-macbook-air-m2",
      description: "Ultra-thin laptop with Apple M2 chip",
      price: 120000,
      category: electronics._id,
      seller: seller1._id,
      images: ["macbook-air.jpg"],
      attributes: {
        ram: "8GB",
        storage: "256GB SSD",
        chip: "Apple M2",
        display: "13.6 inch Liquid Retina",
      },
      tags: ["laptop", "apple", "macbook", "electronics"],
      isFeatured: true,
    },

    // Traditional Textiles (with textile-specific attributes)
    {
      name: "Kishuthara Silk Kira",
      slug: "kishuthara-silk-kira",
      description:
        "Handwoven silk kira from Khoma village, featuring traditional motifs",
      price: 15000,
      category: textiles._id,
      seller: seller2._id,
      images: ["kishuthara-kira.jpg"],
      attributes: {
        fabric: "Silk",
        origin: "Lhuntse",
        weavePattern: "Kishuthara",
        length: "6 meters",
        color: "Multicolor",
      },
      tags: ["kira", "silk", "traditional", "bhutanese", "textile"],
      isFeatured: true,
    },
    {
      name: "Yathra Wool Fabric",
      slug: "yathra-wool-fabric",
      description:
        "Traditional striped wool fabric from Bumthang, hand-spun and handwoven",
      price: 4500,
      category: textiles._id,
      seller: seller1._id,
      images: ["yathra-fabric.jpg"],
      attributes: {
        fabric: "Wool",
        origin: "Bumthang",
        weavePattern: "Striped",
        width: "45cm",
      },
      tags: ["yathra", "wool", "bumthang", "traditional", "textile"],
    },
    {
      name: "Gho Traditional Dress",
      slug: "gho-traditional-dress",
      description: "Traditional Bhutanese mens dress for formal occasions",
      price: 8500,
      category: textiles._id,
      seller: seller2._id,
      images: ["gho-dress.jpg"],
      attributes: {
        fabric: "Cotton blend",
        size: "L",
        color: "Navy Blue",
        occasion: "Formal",
      },
      tags: ["gho", "traditional", "bhutanese", "dress", "mens"],
    },
    {
      name: "Rachu Silk Scarf",
      slug: "rachu-silk-scarf",
      description: "Traditional silk scarf for women, worn over kira",
      price: 3500,
      category: textiles._id,
      seller: seller1._id,
      images: ["rachu-scarf.jpg"],
      attributes: {
        fabric: "Silk",
        color: "Red and Gold",
        length: "2.5 meters",
      },
      tags: ["rachu", "silk", "scarf", "traditional", "womens"],
    },

    // Food & Beverages
    {
      name: "Ema Datshi Paste",
      slug: "ema-datshi-paste",
      description:
        "Ready-to-cook Bhutans national dish paste, made with fresh chilies and cheese",
      price: 350,
      category: food._id,
      seller: seller2._id,
      images: ["ema-datshi.jpg"],
      attributes: {
        weight: "500g",
        type: "Paste",
        spiceLevel: "Hot",
        ingredients: "Chili, Cheese, Garlic",
      },
      tags: ["ema datshi", "bhutanese", "food", "chili", "national dish"],
    },
    {
      name: "Bhutanese Red Rice",
      slug: "bhutanese-red-rice",
      description:
        "Organic red rice grown in Paro valley, nutty flavor and high in nutrients",
      price: 280,
      category: food._id,
      seller: seller1._id,
      images: ["red-rice.jpg"],
      attributes: {
        weight: "1kg",
        type: "Rice",
        origin: "Paro",
        organic: true,
      },
      tags: ["red rice", "organic", "paro", "bhutanese", "food"],
      isFeatured: true,
    },
    {
      name: "Suja Butter Tea",
      slug: "suja-butter-tea",
      description:
        "Traditional Bhutanese butter tea mix, perfect for cold weather",
      price: 450,
      category: food._id,
      seller: seller2._id,
      images: ["suja-tea.jpg"],
      attributes: {
        weight: "250g",
        type: "Tea",
        ingredients: "Black tea, Butter, Salt",
      },
      tags: ["suja", "butter tea", "traditional", "bhutanese", "beverage"],
    },
    {
      name: "Buckwheat Flour",
      slug: "buckwheat-flour",
      description:
        "Stone-ground buckwheat flour for making puta noodles and pancakes",
      price: 180,
      category: food._id,
      seller: seller1._id,
      images: ["buckwheat-flour.jpg"],
      attributes: { weight: "1kg", type: "Flour", origin: "Haa" },
      tags: ["buckwheat", "flour", "haa", "puta", "bhutanese"],
    },

    // Books
    {
      name: "Bhutan: A Visual Odyssey",
      slug: "bhutan-visual-odyssey",
      description:
        "Coffee table book showcasing the stunning landscapes and culture of Bhutan",
      price: 2500,
      category: books._id,
      seller: seller2._id,
      images: ["bhutan-book.jpg"],
      attributes: {
        author: "Karma Phuntsho",
        pages: 320,
        language: "English",
        publisher: "DSB Publications",
      },
      tags: ["bhutan", "photography", "book", "culture", "travel"],
    },
    {
      name: "History of Bhutan",
      slug: "history-of-bhutan",
      description:
        "Comprehensive history of the Kingdom of Bhutan from ancient times",
      price: 1800,
      category: books._id,
      seller: seller1._id,
      images: ["history-book.jpg"],
      attributes: {
        author: "Karma Phuntsho",
        pages: 680,
        language: "English",
        publisher: "Harvard University Press",
      },
      tags: ["history", "bhutan", "book", "academic", "culture"],
    },

    // Home & Living
    {
      name: "Bhutanese Prayer Wheel",
      slug: "bhutanese-prayer-wheel",
      description:
        "Hand-crafted copper prayer wheel with Om Mani Padme Hum mantra",
      price: 3200,
      category: home._id,
      seller: seller2._id,
      images: ["prayer-wheel.jpg"],
      attributes: {
        material: "Copper",
        height: "15cm",
        origin: "Thimphu",
        mantra: "Om Mani Padme Hum",
      },
      tags: ["prayer wheel", "copper", "religious", "bhutanese", "home decor"],
    },
    {
      name: "Wooden Choesham Cabinet",
      slug: "wooden-choesham-cabinet",
      description: "Traditional Bhutanese painted wooden cabinet for altar",
      price: 28000,
      category: home._id,
      seller: seller1._id,
      images: ["choesham.jpg"],
      attributes: {
        material: "Pine Wood",
        dimensions: "120x60x180cm",
        painted: true,
        motifs: "Traditional Bhutanese",
      },
      tags: [
        "choesham",
        "cabinet",
        "wood",
        "traditional",
        "bhutanese",
        "furniture",
      ],
    },
    {
      name: "Handmade Incense Sticks",
      slug: "handmade-incense-sticks",
      description:
        "Traditional Bhutanese incense made from natural herbs and juniper",
      price: 250,
      category: home._id,
      seller: seller2._id,
      images: ["incense.jpg"],
      attributes: {
        quantity: "30 sticks",
        scent: "Juniper",
        origin: "Bumthang",
        burnTime: "45 minutes",
      },
      tags: ["incense", "juniper", "bumthang", "traditional", "bhutanese"],
    },

    // Handicrafts
    {
      name: "Thangka Painting - Green Tara",
      slug: "thangka-green-tara",
      description: "Hand-painted thangka on cotton canvas depicting Green Tara",
      price: 45000,
      category: handicrafts._id,
      seller: seller1._id,
      images: ["thangka-tara.jpg"],
      attributes: {
        deity: "Green Tara",
        size: "60x80cm",
        material: "Cotton canvas",
        paint: "Mineral pigments",
        origin: "Thimphu",
      },
      tags: [
        "thangka",
        "painting",
        "green tara",
        "buddhist",
        "art",
        "bhutanese",
      ],
      isFeatured: true,
    },
    {
      name: "Bamboo Bangchung",
      slug: "bamboo-bangchung",
      description:
        "Traditional Bhutanese bamboo food container, handwoven in Kanglung",
      price: 1200,
      category: handicrafts._id,
      seller: seller2._id,
      images: ["bangchung.jpg"],
      attributes: {
        material: "Bamboo",
        size: "Medium",
        origin: "Trashigang",
        use: "Food container",
      },
      tags: ["bangchung", "bamboo", "traditional", "bhutanese", "craft"],
    },
    {
      name: "Dapa Wooden Bowl Set",
      slug: "dapa-wooden-bowl-set",
      description:
        "Set of 4 hand-carved wooden bowls used in traditional Bhutanese homes",
      price: 2800,
      category: handicrafts._id,
      seller: seller1._id,
      images: ["dapa-bowls.jpg"],
      attributes: {
        material: "Walnut wood",
        quantity: 4,
        diameter: "15cm",
        finish: "Natural lacquer",
      },
      tags: ["dapa", "wooden bowl", "handcarved", "traditional", "bhutanese"],
    },
    {
      name: "Pottery Vase from Trashi Yangtse",
      slug: "pottery-vase-trashi-yangtse",
      description:
        "Authentic hand-thrown pottery from master potters of Trashi Yangtse",
      price: 1800,
      category: handicrafts._id,
      seller: seller2._id,
      images: ["pottery-vase.jpg"],
      attributes: {
        material: "Clay",
        origin: "Trashi Yangtse",
        height: "25cm",
        finish: "Unglazed natural",
      },
      tags: ["pottery", "vase", "trashi yangtse", "handmade", "bhutanese"],
    },

    // More Electronics to reach 50+
    {
      name: "Anker PowerBank 20000mAh",
      slug: "anker-powerbank-20000",
      description: "High-capacity portable charger for travel",
      price: 4500,
      category: electronics._id,
      seller: seller2._id,
      images: ["anker-powerbank.jpg"],
      attributes: {
        capacity: "20000mAh",
        ports: "USB-C, USB-A",
        charging: "Fast Charge 22.5W",
      },
      tags: ["powerbank", "anker", "electronics", "travel", "charging"],
    },
    {
      name: "TP-Link WiFi Router",
      slug: "tplink-wifi-router",
      description: "Dual-band WiFi 6 router for fast home internet",
      price: 8500,
      category: electronics._id,
      seller: seller1._id,
      images: ["tplink-router.jpg"],
      attributes: {
        band: "Dual-band",
        standard: "WiFi 6",
        speed: "AX1800",
        ports: "4x LAN, 1x WAN",
      },
      tags: ["router", "tplink", "wifi", "electronics", "networking"],
    },
    {
      name: "Canon EOS R50 Camera",
      slug: "canon-eos-r50",
      description: "Mirrorless camera for photography enthusiasts",
      price: 85000,
      category: electronics._id,
      seller: seller2._id,
      images: ["canon-r50.jpg"],
      attributes: {
        sensor: "24.2MP APS-C",
        video: "4K",
        lens: "18-45mm kit",
        connectivity: "WiFi, Bluetooth",
      },
      tags: ["camera", "canon", "mirrorless", "photography", "electronics"],
    },
    {
      name: "JBL Flip 6 Speaker",
      slug: "jbl-flip-6",
      description: "Portable waterproof Bluetooth speaker",
      price: 12000,
      category: electronics._id,
      seller: seller1._id,
      images: ["jbl-flip6.jpg"],
      attributes: {
        waterproof: "IP67",
        battery: "12 hours",
        connectivity: "Bluetooth 5.1",
        power: "30W",
      },
      tags: ["speaker", "jbl", "bluetooth", "electronics", "audio"],
    },
    {
      name: "Kindle Paperwhite",
      slug: "kindle-paperwhite",
      description: "E-reader with adjustable warm light, waterproof",
      price: 18000,
      category: electronics._id,
      seller: seller2._id,
      images: ["kindle.jpg"],
      attributes: {
        storage: "8GB",
        display: "6.8 inch",
        waterproof: "IPX8",
        battery: "10 weeks",
      },
      tags: ["kindle", "ereader", "amazon", "electronics", "reading"],
    },
    {
      name: "USB-C Hub 7-in-1",
      slug: "usbc-hub-7in1",
      description: "Multi-port USB-C hub for laptops",
      price: 3500,
      category: electronics._id,
      seller: seller1._id,
      images: ["usbc-hub.jpg"],
      attributes: {
        ports: "4K HDMI, 3x USB-A, SD card, TF card, PD charging",
        compatibility: "MacBook, Windows laptops",
      },
      tags: ["usb hub", "accessories", "electronics", "laptop", "usbc"],
    },

    // More Food
    {
      name: "Bhutanese Honey",
      slug: "bhutanese-honey",
      description: "Raw organic honey from Himalayan bee farms in Wangdue",
      price: 650,
      category: food._id,
      seller: seller2._id,
      images: ["honey.jpg"],
      attributes: {
        weight: "500g",
        type: "Raw Honey",
        origin: "Wangdue",
        organic: true,
      },
      tags: ["honey", "organic", "wangdue", "bhutanese", "natural"],
    },
    {
      name: "Ara Rice Wine",
      slug: "ara-rice-wine",
      description: "Traditional Bhutanese rice wine, home-brewed from red rice",
      price: 800,
      category: food._id,
      seller: seller1._id,
      images: ["ara-wine.jpg"],
      attributes: {
        volume: "750ml",
        type: "Rice Wine",
        alcoholContent: "15-20%",
        origin: "Bumthang",
      },
      tags: ["ara", "rice wine", "traditional", "bhutanese", "beverage"],
    },
    {
      name: "Ezay Chili Sauce",
      slug: "ezay-chili-sauce",
      description: "Spicy Bhutanese chili condiment with cheese and coriander",
      price: 220,
      category: food._id,
      seller: seller2._id,
      images: ["ezay-sauce.jpg"],
      attributes: {
        weight: "300g",
        spiceLevel: "Very Hot",
        ingredients: "Chili, Cheese, Coriander, Onion",
      },
      tags: ["ezay", "chili sauce", "bhutanese", "condiment", "spicy"],
    },

    // More Handicrafts
    {
      name: "Mask Dance Costume",
      slug: "mask-dance-costume",
      description: "Traditional Cham dance costume used in tsechu festivals",
      price: 35000,
      category: handicrafts._id,
      seller: seller1._id,
      images: ["cham-costume.jpg"],
      attributes: {
        material: "Silk brocade",
        size: "Adult L",
        origin: "Paro",
        occasion: "Tsechu Festival",
      },
      tags: [
        "cham",
        "mask dance",
        "tsechu",
        "costume",
        "festival",
        "bhutanese",
      ],
    },
    {
      name: "Silver Koma Brooch Set",
      slug: "silver-koma-brooch",
      description:
        "Traditional silver brooches worn with kira, handcrafted in Thimphu",
      price: 8500,
      category: handicrafts._id,
      seller: seller2._id,
      images: ["koma-brooch.jpg"],
      attributes: {
        material: "Silver",
        set: 3,
        origin: "Thimphu",
        style: "Traditional",
      },
      tags: ["koma", "silver", "brooch", "traditional", "bhutanese", "jewelry"],
    },
    {
      name: "Hand-carved Wooden Phallus",
      slug: "wooden-phallus-carving",
      description:
        "Traditional good luck charm, hand-carved from Himalayan wood",
      price: 950,
      category: handicrafts._id,
      seller: seller1._id,
      images: ["wooden-phallus.jpg"],
      attributes: {
        material: "Pine Wood",
        height: "20cm",
        origin: "Thimphu",
        finish: "Painted",
      },
      tags: [
        "phallus",
        "lucky charm",
        "traditional",
        "bhutanese",
        "wood carving",
      ],
    },
    {
      name: "Tsechu Mask - Mahakala",
      slug: "tsechu-mask-mahakala",
      description:
        "Handcrafted papier mache mask of Mahakala deity used in Cham dances",
      price: 12000,
      category: handicrafts._id,
      seller: seller2._id,
      images: ["mahakala-mask.jpg"],
      attributes: {
        material: "Papier Mache",
        deity: "Mahakala",
        size: "Full face",
        painted: true,
        origin: "Bumthang",
      },
      tags: ["mask", "mahakala", "cham", "tsechu", "bhutanese", "religious"],
    },
  ];

  const products = await Product.insertMany(productsData);
  console.log(`Created ${products.length} products`);

  // ── Inventory ─────────────────────────────────────────
  const inventoryData = products.map((p) => ({
    product: p._id,
    quantity: Math.floor(Math.random() * 100) + 10,
    reserved: 0,
    lowStockThreshold: 5,
    lastRestocked: new Date(),
  }));
  await Inventory.insertMany(inventoryData);
  console.log(`Created ${inventoryData.length} inventory records`);

  // ── Orders ────────────────────────────────────────────
  const customers = users.filter((u) => u.role === "customer");
  const ordersData = [];

  for (let i = 0; i < 20; i++) {
    const customer = customers[i % customers.length];
    const product1 = products[Math.floor(Math.random() * products.length)];
    const product2 = products[Math.floor(Math.random() * products.length)];
    const qty1 = Math.floor(Math.random() * 3) + 1;
    const qty2 = Math.floor(Math.random() * 2) + 1;
    const subtotal = product1.price * qty1 + product2.price * qty2;
    const shippingCost = 150;

    ordersData.push({
      user: customer._id,
      items: [
        {
          product: product1._id,
          name: product1.name,
          price: product1.price,
          quantity: qty1,
          image: product1.images[0],
        },
        {
          product: product2._id,
          name: product2.name,
          price: product2.price,
          quantity: qty2,
          image: product2.images[0],
        },
      ],
      shippingAddress: customer.addresses[0],
      paymentMethod: ["card", "cash", "mbob"][i % 3],
      paymentStatus: i < 15 ? "paid" : "pending",
      status: ["placed", "confirmed", "shipped", "delivered"][i % 4],
      subtotal,
      shippingCost,
      total: subtotal + shippingCost,
      createdAt: new Date(
        Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
      ),
    });
  }

  await Order.insertMany(ordersData);
  console.log(`Created ${ordersData.length} orders`);

  // ── Reviews ───────────────────────────────────────────
  const reviewsData = [];
  for (let i = 0; i < 30; i++) {
    const customer = customers[i % customers.length];
    const product = products[i % products.length];
    reviewsData.push({
      product: product._id,
      user: customer._id,
      rating: Math.floor(Math.random() * 3) + 3,
      title: [
        "Great product!",
        "Highly recommend",
        "Good value",
        "Authentic Bhutanese",
        "Excellent quality",
      ][i % 5],
      comment: [
        "Very happy with this purchase. Fast delivery too.",
        "Authentic Bhutanese product, exactly as described.",
        "Good quality for the price. Will buy again.",
        "Traditional craftsmanship at its finest.",
        "Perfect gift for friends abroad.",
      ][i % 5],
      isVerifiedPurchase: i % 2 === 0,
    });
  }
  await Review.insertMany(reviewsData);
  console.log(`Created ${reviewsData.length} reviews`);

  console.log("\nSeed completed successfully!");
  console.log(
    `Users: ${users.length} | Products: ${products.length} | Orders: ${ordersData.length} | Reviews: ${reviewsData.length}`,
  );
  process.exit(0);
};

seed().catch((err) => {
  console.error("Seed error:", err.message);
  process.exit(1);
});
