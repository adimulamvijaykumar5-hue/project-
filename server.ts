/**
 * Express Server with Node.js & Vite for Development
 * Persists data to a local db.json file
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "database.json");

app.use(express.json());

// Initialize Gemini API Client
const geminiApiKey = process.env.GEMINI_API_KEY || "";
let ai: GoogleGenAI | null = null;
if (geminiApiKey) {
  ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  console.log("Gemini client successfully initialized");
} else {
  console.warn("No GEMINI_API_KEY environment variable found. AI recommendations will run in mock mode.");
}

// Ensure database file exists with seed data
function initDatabase() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      JSON.parse(content);
      return;
    } catch (e) {
      console.error("Error reading database. Re-initializing.");
    }
  }

  const initialSeed = {
    products: [
      {
        id: "p1",
        name: "Premium Kaju Katli",
        category: "Sweets",
        price: 800,
        stock: 120,
        unit: "kg",
        shelfLifeDays: 15,
        expiryDate: "2026-06-22",
        thresholdStock: 20,
        batchNumber: "B-KJK-09",
        description: "Mouth-melting premium silver-foiled cashew sweets made with organic raw cashews and minimum sugar.",
        image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300&auto=format&fit=crop&q=60"
      },
      {
        id: "p2",
        name: "Special Motichoor Ladoo",
        category: "Sweets",
        price: 450,
        stock: 15, // Set low to trigger alerts
        unit: "kg",
        shelfLifeDays: 7,
        expiryDate: "2026-06-14",
        thresholdStock: 25,
        batchNumber: "B-MCL-11",
        description: "Soft, ghee-infused gram-flour pearls shaped into spherical traditional delights with saffron.",
        image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300&auto=format&fit=crop&q=60"
      },
      {
        id: "p3",
        name: "Pure Ghee Mysore Pak",
        category: "Sweets",
        price: 600,
        stock: 75,
        unit: "kg",
        shelfLifeDays: 20,
        expiryDate: "2026-06-27",
        thresholdStock: 15,
        batchNumber: "B-MSP-04",
        description: "Traditional royal sweet of Karnataka crafted with rich aroma-filled desi ghee, gram flour, and sugar.",
        image: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=300&auto=format&fit=crop&q=60"
      },
      {
        id: "p4",
        name: "Assorted Royal Dry Fruit Case",
        category: "Dry Fruits",
        price: 1200,
        stock: 65,
        unit: "box",
        shelfLifeDays: 180,
        expiryDate: "2026-12-05",
        thresholdStock: 15,
        batchNumber: "B-DFC-01",
        description: "Vibrant custom wood case packed with high-grade Almonds, Pistachios, Cashews, and dry seed and raisins mix.",
        image: "https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=300&auto=format&fit=crop&q=60"
      },
      {
        id: "p5",
        name: "Crispy Spicy Kara Boondi",
        category: "Snacks",
        price: 320,
        stock: 90,
        unit: "kg",
        shelfLifeDays: 45,
        expiryDate: "2026-07-22",
        thresholdStock: 30,
        batchNumber: "B-KBD-02",
        description: "Savoury and spiced deep-fried chickpea flour droplets punctuated with cashews and curry leaves.",
        image: "https://images.unsplash.com/photo-1601050690597-df056fb49785?w=300&auto=format&fit=crop&q=60"
      },
      {
        id: "p6",
        name: "Baked Multi-grain Murukku",
        category: "Snacks",
        price: 380,
        stock: 50,
        unit: "kg",
        shelfLifeDays: 50,
        expiryDate: "2026-07-27",
        thresholdStock: 20,
        batchNumber: "B-MRK-18",
        description: "A healthy baked twist to the traditional south Indian crispy snack with rice flour, oats, ragi and sesame.",
        image: "https://images.unsplash.com/photo-1601050690597-df056fb49785?w=300&auto=format&fit=crop&q=60"
      },
      {
        id: "p7",
        name: "Handmade Eco Clay Ganesha Idol",
        category: "Decorations",
        price: 499,
        stock: 45,
        unit: "pcs",
        shelfLifeDays: 3650,
        expiryDate: "2036-05-30",
        thresholdStock: 10,
        batchNumber: "B-GSH-02",
        description: "100% biodegradable clay Ganesha crafted by traditional potters. Hand-painted with natural water colors.",
        image: "https://images.unsplash.com/photo-1567591905632-9a59eed2615a?w=300&auto=format&fit=crop&q=60"
      },
      {
        id: "p8",
        name: "Marigold Hangings & Mango Leaves Garland",
        category: "Decorations",
        price: 110,
        stock: 95,
        unit: "pcs",
        shelfLifeDays: 6,
        expiryDate: "2026-06-13",
        thresholdStock: 15,
        batchNumber: "B-GAR-99",
        description: "Fresh vibrant orange and yellow marigold garlands with sacred fresh mango leaves for gateway decoration.",
        image: "https://images.unsplash.com/photo-1567591905632-9a59eed2615a?w=300&auto=format&fit=crop&q=60"
      },
      {
        id: "p9",
        name: "Solid Brass Peacock Diya (Large)",
        category: "Puja Items",
        price: 650,
        stock: 32,
        unit: "pcs",
        shelfLifeDays: 3650,
        expiryDate: "2036-05-30",
        thresholdStock: 5,
        batchNumber: "B-BDY-07",
        description: "Elegant polished brass oil lamp styled with a majestic peacock, bringing standard spiritual lighting to homes.",
        image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=300&auto=format&fit=crop&q=60"
      },
      {
        id: "p10",
        name: "Kashmiri Kesar (Saffron) 1g Pack",
        category: "Groceries",
        price: 350,
        stock: 12, // Low stock alert
        unit: "pcs",
        shelfLifeDays: 730,
        expiryDate: "2028-06-01",
        thresholdStock: 20,
        batchNumber: "B-KSR-15",
        description: "Grade-A handpicked crimson Saffron stigmas directly sourced from the organic fields of Pampore, Kashmir.",
        image: "https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=300&auto=format&fit=crop&q=60"
      },
      {
        id: "p11",
        name: "Cold-Pressed Sesame Oil (Til Oil)",
        category: "Groceries",
        price: 310,
        stock: 110,
        unit: "L",
        shelfLifeDays: 360,
        expiryDate: "2027-06-02",
        thresholdStock: 25,
        batchNumber: "B-TSO-33",
        description: "Pure wooden-pressed gingelly oil, perfect for lighting lamps and rich culinary preparations.",
        image: "https://images.unsplash.com/photo-1524179091875-bf99a9a6af57?w=300&auto=format&fit=crop&q=60"
      },
      {
        id: "p12",
        name: "Camphor & Karpur Tablets Premium Pack",
        category: "Puja Items",
        price: 150,
        stock: 150,
        unit: "pcs",
        shelfLifeDays: 730,
        expiryDate: "2028-06-01",
        thresholdStock: 30,
        batchNumber: "B-CMP-05",
        description: "High-grade sootless pure camphor for divine daily pujas. Refined crystal composition.",
        image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=300&auto=format&fit=crop&q=60"
      }
    ],
    combos: [
      {
        id: "c1",
        name: "Shubh Diwali Premium Gift Chest",
        theme: "Diwali",
        products: [
          { productId: "p1", quantity: 1 },
          { productId: "p4", quantity: 1 },
          { productId: "p9", quantity: 1 }
        ],
        price: 2650,
        discountPrice: 2399,
        published: true,
        description: "Welcome goddess Lakshmi with our masterpiece royal gift chest containing Kaju Katli (1kg), Assorted Royal Dry Fruit box, and the heavy Solid Brass Peacock Diya.",
        promotionalText: "Elevate your festive gifting with exquisite premium collection of high-purity sweets and traditional home glow."
      },
      {
        id: "c2",
        name: "Utsav Ganesh Chaturthi Holy Bundle",
        theme: "Ganesh Chaturthi",
        products: [
          { productId: "p2", quantity: 1 },
          { productId: "p7", quantity: 1 },
          { productId: "p12", quantity: 1 }
        ],
        price: 1099,
        discountPrice: 949,
        published: true,
        description: "Curated with devotion, this pack includes Modak Ladoo (1kg), 100% Eco Clay Ganesha Idol, and premium pious camphor for your sacred Ganesh sthapana.",
        promotionalText: "An eco-conscious and blessed kit to celebrate Vinayaka Chaturthi in modern homes with ancient purity."
      },
      {
        id: "c3",
        name: "Dussehra Sweet & Crispy Royal Platter",
        theme: "Dussehra",
        products: [
          { productId: "p1", quantity: 1 },
          { productId: "p3", quantity: 1 },
          { productId: "p5", quantity: 1 },
          { productId: "p6", quantity: 1 }
        ],
        price: 2100,
        discountPrice: 1850,
        published: true,
        description: "Savour the victory of good over evil with our delicious combo plate offering Premium Kaju Katli, Mysore Pak, Spicy Kara Boondi, and Baked Murukku.",
        promotionalText: "Double the sweetness and balance it with crunchy savouries, matching every family's festive craving perfectly."
      }
    ],
    orders: [
      {
        id: "ord-101",
        customerName: "Rakesh Sharma",
        customerEmail: "rakesh.sharma@gmail.com",
        items: [
          { id: "c1", name: "Shubh Diwali Premium Gift Chest", type: "combo", quantity: 1, price: 2399 }
        ],
        totalAmount: 2399,
        status: "Delivered",
        orderType: "Individual",
        createdAt: "2026-06-01T14:32:00Z",
        shippingAddress: "Flat 402, Shanti Vihar Apartments, Phase 2, Bangalore - 560037",
        trackingNumber: "TRK-DW88271",
        estimatedDelivery: "2026-06-03"
      },
      {
        id: "ord-102",
        customerName: "Sneha Nair",
        customerEmail: "sneha.nair@hotmail.com",
        items: [
          { id: "c2", name: "Utsav Ganesh Chaturthi Holy Bundle", type: "combo", quantity: 2, price: 949 }
        ],
        totalAmount: 1898,
        status: "Shipped",
        orderType: "Individual",
        createdAt: "2026-06-06T09:15:00Z",
        shippingAddress: "Villa 14, Lotus Green Enclave, Sector 45, Gurgaon - 122003",
        trackingNumber: "TRK-GC11094",
        estimatedDelivery: "2026-06-09"
      }
    ],
    bulkRequests: [
      {
        id: "bulk-201",
        companyName: "Zenith Tech Solutions",
        contactPerson: "Priya Murthy",
        email: "priya.murthy@zenithtech.internal",
        phone: "+91 98860 12345",
        status: "Quoted",
        items: [
          { name: "Premium Cashews & Chocolates Mix Combo", quantity: 250 }
        ],
        budgetPerPack: 650,
        expectedPackCount: 250,
        eventDate: "2026-06-30",
        customRequirements: "Each gift box must have Zenith company logo stickers and personalized corporate greeting cards for employees.",
        offeredQuoteAmount: 156250,
        internalNotes: "Original quote generated on 2026-06-05. Offered special volume discount of 15% on bulk nuts and branded boxes."
      },
      {
        id: "bulk-202",
        companyName: "Rhythm Marketing Corp",
        contactPerson: "Arjun Verma",
        email: "arjun@rhythm.agency",
        phone: "+91 97722 00119",
        status: "Pending",
        items: [
          { name: "Special Traditional Sweets & Brass Oil Lamp Combo", quantity: 80 }
        ],
        budgetPerPack: 1000,
        expectedPackCount: 80,
        eventDate: "2026-07-15",
        customRequirements: "We want half Mysore Pak and half Dry Fruit boxes in each custom combo pack.",
        internalNotes: ""
      }
    ],
    tickets: [
      {
        id: "tkt-301",
        customerName: "Vijay Kumar",
        email: "vijay.k@gmail.com",
        subject: "Shelf-life queries for Kaju Katli in Diwali Chest",
        message: "Hi Sharadha Stores, I plan to order 15 boxes of Shubh Diwali Premium Chest contextually for the coming week. What is the shelf life of the sweets and how long will they remain fresh without refrigeration?",
        status: "Resolved",
        createdAt: "2026-06-04T11:20:00Z",
        replies: [
          {
            sender: "Support",
            text: "Hello Vijay, thank you for writing in! Our Premium Kaju Katli has a shelf life of 15 days at standard room temperature because we pack them in hyper-hygienic modified atmosphere containers. Kept in dry storage, they remain absolutely perfect. For even longer freshness (up to 25 days), you can store them in normal refrigeration. Let us know if you need any customizations!",
            timestamp: "2026-06-04T14:45:00Z"
          }
        ]
      },
      {
        id: "tkt-302",
        customerName: "Karan Johar",
        email: "karan.j@karnfilms.com",
        subject: "Corporate Bulk Quote status query",
        message: "We logged an inquiry for 100 sets of Sweets & Brass Lamp Combo yesterday. When can we expect the official quotation so we can secure the order approval pipeline?",
        status: "Open",
        createdAt: "2026-06-06T18:05:00Z",
        replies: []
      }
    ],
    faqs: [
      {
        id: "faq-1",
        question: "Can I customize the combo packs on your website?",
        answer: "Yes, absolutely! Customers can use our interactive Festival Combo Builder. Simply browse the catalog, click 'Add to Custom Combo', adjust quantities, auto-calculate prices, add a personalized greeting note, select a festive wrap theme, and checkout immediately.",
        category: "Combo Pack Customization"
      },
      {
        id: "faq-2",
        question: "What is the minimum volume required for corporate bulk pricing?",
        answer: "Our standard corporate price slabs kick in for orders starting at 25 combo packs. For bulk gifts, you can use our exclusive Bulk Enquiry module to specify budgets, customize packages, receive a custom quote, print company branding, and complete a streamlined approval workflow.",
        category: "Corporate Buying"
      },
      {
        id: "faq-3",
        question: "How do you guarantee stock and shelf-life validity?",
        answer: "Our intelligent inventory engine monitors stock and automatically validates product availability to ensure zero combo creation mismatches. In addition, our systems track batch numbers and shelf-life variables so we never deliver sweets close to their expiry.",
        category: "Quality and Logistics"
      }
    ],
    notifications: [
      {
        id: "not-501",
        type: "WhatsApp",
        recipient: "+91 98860 12345",
        title: "Zenith Tech Solutions Quote Generated",
        body: "Hello Priya, your custom corporate gift pack quotation of Rs. 1,56,250 is ready! Please review, download, or approve the quotation directly on your dashboard. - Sharadha Stores.",
        sentAt: "2026-06-05T12:00:00Z"
      },
      {
        id: "not-502",
        type: "Email",
        recipient: "rakesh.sharma@gmail.com",
        title: "Your Order #ord-101 has been Delivered!",
        body: "Hi Rakesh, great news! Your 'Shubh Diwali Premium Gift Chest' order has been delivered at Bangalore. We hope you love the taste and aesthetics. Wishing you a wonderful celebration! - Sharadha Stores.",
        sentAt: "2026-06-03T16:10:00Z"
      }
    ]
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(initialSeed, null, 2), "utf-8");
  console.log("Database seeded successfully in database.json");
}

initDatabase();

// Helper to read database
function readDB() {
  try {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to read database file, returning empty state", error);
    return { products: [], combos: [], orders: [], bulkRequests: [], tickets: [], faqs: [], notifications: [] };
  }
}

// Helper to write database
function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to write to database file", error);
  }
}

// REST APIs
// --- GET database state (for testing / raw download if needed) ---
app.get("/api/db-raw", (req, res) => {
  res.json(readDB());
});

// --- PRODUCTS ---
app.get("/api/products", (req, res) => {
  const db = readDB();
  res.json(db.products || []);
});

app.post("/api/products", (req, res) => {
  const db = readDB();
  const newProduct = {
    id: "p" + (Date.now() + Math.floor(Math.random() * 100)),
    name: req.body.name,
    category: req.body.category,
    price: Number(req.body.price),
    stock: Number(req.body.stock),
    unit: req.body.unit || "kg",
    shelfLifeDays: Number(req.body.shelfLifeDays || 30),
    expiryDate: req.body.expiryDate || new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split("T")[0],
    thresholdStock: Number(req.body.thresholdStock || 15),
    batchNumber: req.body.batchNumber || "B-" + Math.floor(Math.random() * 1000),
    description: req.body.description || "",
    image: req.body.image || "https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=300&auto=format&fit=crop&q=60"
  };
  db.products = db.products || [];
  db.products.push(newProduct);
  writeDB(db);
  res.status(201).json(newProduct);
});

app.put("/api/products/:id", (req, res) => {
  const db = readDB();
  db.products = db.products || [];
  const index = db.products.findIndex((p: any) => p.id === req.params.id);
  if (index !== -1) {
    db.products[index] = {
      ...db.products[index],
      ...req.body,
      price: req.body.price !== undefined ? Number(req.body.price) : db.products[index].price,
      stock: req.body.stock !== undefined ? Number(req.body.stock) : db.products[index].stock,
      thresholdStock: req.body.thresholdStock !== undefined ? Number(req.body.thresholdStock) : db.products[index].thresholdStock,
      shelfLifeDays: req.body.shelfLifeDays !== undefined ? Number(req.body.shelfLifeDays) : db.products[index].shelfLifeDays
    };
    writeDB(db);
    res.json(db.products[index]);
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

app.delete("/api/products/:id", (req, res) => {
  const db = readDB();
  db.products = db.products || [];
  db.products = db.products.filter((p: any) => p.id !== req.params.id);
  writeDB(db);
  res.json({ success: true });
});

// --- COMBOS ---
app.get("/api/combos", (req, res) => {
  const db = readDB();
  res.json(db.combos || []);
});

app.post("/api/combos", (req, res) => {
  const db = readDB();
  const newCombo = {
    id: "c" + (Date.now() + Math.floor(Math.random() * 100)),
    name: req.body.name,
    theme: req.body.theme || "Generic / Celebration",
    products: req.body.products || [], // array of {productId, quantity}
    price: Number(req.body.price),
    discountPrice: Number(req.body.discountPrice),
    published: req.body.published !== undefined ? req.body.published : true,
    description: req.body.description || "",
    isCustom: req.body.isCustom || false,
    giftNote: req.body.giftNote || "",
    promotionalText: req.body.promotionalText || ""
  };
  db.combos = db.combos || [];
  db.combos.push(newCombo);
  writeDB(db);
  res.status(201).json(newCombo);
});

app.put("/api/combos/:id", (req, res) => {
  const db = readDB();
  db.combos = db.combos || [];
  const index = db.combos.findIndex((c: any) => c.id === req.params.id);
  if (index !== -1) {
    db.combos[index] = { ...db.combos[index], ...req.body };
    writeDB(db);
    res.json(db.combos[index]);
  } else {
    res.status(404).json({ error: "Combo not found" });
  }
});

app.delete("/api/combos/:id", (req, res) => {
  const db = readDB();
  db.combos = db.combos || [];
  db.combos = db.combos.filter((c: any) => c.id !== req.params.id);
  writeDB(db);
  res.json({ success: true });
});

// --- ORDERS ---
app.get("/api/orders", (req, res) => {
  const db = readDB();
  res.json(db.orders || []);
});

app.post("/api/orders", (req, res) => {
  const db = readDB();
  const orderItems = req.body.items || [];
  
  // Auto-validate and deduct stock for products inside order
  db.products = db.products || [];
  
  // We'll perform a precheck to verify stock
  let stockShortage = false;
  let shortageMsg = "";

  for (const item of orderItems) {
    if (item.type === "product") {
      const prod = db.products.find((p: any) => p.id === item.id);
      if (!prod || prod.stock < item.quantity) {
        stockShortage = true;
        shortageMsg = `Insufficient stock for product: ${prod ? prod.name : item.name}. Current stock: ${prod ? prod.stock : 0}. Requested: ${item.quantity}`;
        break;
      }
    } else if (item.type === "combo") {
      db.combos = db.combos || [];
      const combo = db.combos.find((c: any) => c.id === item.id);
      if (combo) {
        for (const cProd of combo.products) {
          const prod = db.products.find((p: any) => p.id === cProd.productId);
          const required = cProd.quantity * item.quantity;
          if (!prod || prod.stock < required) {
            stockShortage = true;
            shortageMsg = `Sweets/Items inside '${combo.name}' have insufficient stock! Product: ${prod ? prod.name : 'Unknown'}. Current stock: ${prod ? prod.stock : 0}. Required: ${required}`;
            break;
          }
        }
      }
    }
  }

  if (stockShortage) {
    return res.status(400).json({ error: shortageMsg });
  }

  // Deduct stocks
  for (const item of orderItems) {
    if (item.type === "product") {
      const prod = db.products.find((p: any) => p.id === item.id);
      if (prod) prod.stock -= item.quantity;
    } else if (item.type === "combo") {
      const combo = db.combos.find((c: any) => c.id === item.id);
      if (combo) {
        for (const cProd of combo.products) {
          const prod = db.products.find((p: any) => p.id === cProd.productId);
          if (prod) prod.stock -= (cProd.quantity * item.quantity);
        }
      }
    }
  }

  // Create order
  const newOrder = {
    id: "ord-" + Math.floor(100 + Math.random() * 900),
    customerName: req.body.customerName || "Walk-in Customer",
    customerEmail: req.body.customerEmail || "customer@sharadhastores.com",
    items: orderItems,
    totalAmount: Number(req.body.totalAmount),
    status: "Pending",
    orderType: req.body.orderType || "Individual",
    createdAt: new Date().toISOString(),
    shippingAddress: req.body.shippingAddress || "Main Store Pickup"
  };

  db.orders = db.orders || [];
  db.orders.unshift(newOrder);

  // Auto generate WhatsApp notification
  const phone = req.body.phone || "+91 99000 11223";
  const watsappNotif = {
    id: "not-" + Math.floor(100 + Math.random() * 900),
    type: "WhatsApp" as const,
    recipient: phone,
    title: "Order Received!",
    body: `Hello ${newOrder.customerName}, your Sharadha Stores order ${newOrder.id} of Rs. ${newOrder.totalAmount} has been custom packed! Status: Pending. Track link will be sent shortly.`,
    sentAt: new Date().toISOString()
  };
  db.notifications = db.notifications || [];
  db.notifications.unshift(watsappNotif);

  writeDB(db);
  res.status(201).json(newOrder);
});

app.put("/api/orders/:id", (req, res) => {
  const db = readDB();
  db.orders = db.orders || [];
  const index = db.orders.findIndex((o: any) => o.id === req.params.id);
  if (index !== -1) {
    db.orders[index] = { ...db.orders[index], ...req.body };

    // Push state update notifications
    const targetOrder = db.orders[index];
    const statusNotif = {
      id: "not-" + Math.floor(100 + Math.random() * 900),
      type: "Email" as const,
      recipient: targetOrder.customerEmail,
      title: `Order Update: #${targetOrder.id} is ${targetOrder.status}`,
      body: `Hi ${targetOrder.customerName}, your Sharadha Stores order #${targetOrder.id} has been processed. Current Status: ${targetOrder.status}. Shipping target: ${targetOrder.shippingAddress}.`,
      sentAt: new Date().toISOString()
    };
    db.notifications = db.notifications || [];
    db.notifications.unshift(statusNotif);

    writeDB(db);
    res.json(db.orders[index]);
  } else {
    res.status(404).json({ error: "Order not found" });
  }
});

// --- CORPORATE BULK REQUESTS ---
app.get("/api/bulk-requests", (req, res) => {
  const db = readDB();
  res.json(db.bulkRequests || []);
});

app.post("/api/bulk-requests", (req, res) => {
  const db = readDB();
  const newRequest = {
    id: "bulk-" + Math.floor(100 + Math.random() * 900),
    companyName: req.body.companyName,
    contactPerson: req.body.contactPerson,
    email: req.body.email,
    phone: req.body.phone,
    status: "Pending",
    items: req.body.items || [],
    budgetPerPack: Number(req.body.budgetPerPack),
    expectedPackCount: Number(req.body.expectedPackCount),
    eventDate: req.body.eventDate,
    customRequirements: req.body.customRequirements,
    internalNotes: ""
  };
  db.bulkRequests = db.bulkRequests || [];
  db.bulkRequests.unshift(newRequest);
  writeDB(db);
  res.status(201).json(newRequest);
});

app.put("/api/bulk-requests/:id", (req, res) => {
  const db = readDB();
  db.bulkRequests = db.bulkRequests || [];
  const index = db.bulkRequests.findIndex((br: any) => br.id === req.params.id);
  if (index !== -1) {
    db.bulkRequests[index] = { ...db.bulkRequests[index], ...req.body };
    writeDB(db);
    res.json(db.bulkRequests[index]);
  } else {
    res.status(404).json({ error: "Bulk request not found" });
  }
});

// --- SUPPORT TICKETS ---
app.get("/api/tickets", (req, res) => {
  const db = readDB();
  res.json(db.tickets || []);
});

app.post("/api/tickets", (req, res) => {
  const db = readDB();
  const newTicket = {
    id: "tkt-" + Math.floor(100 + Math.random() * 900),
    customerName: req.body.customerName,
    email: req.body.email,
    subject: req.body.subject,
    message: req.body.message,
    status: "Open",
    createdAt: new Date().toISOString(),
    replies: []
  };
  db.tickets = db.tickets || [];
  db.tickets.unshift(newTicket);
  writeDB(db);
  res.status(201).json(newTicket);
});

app.post("/api/tickets/:id/replies", (req, res) => {
  const db = readDB();
  db.tickets = db.tickets || [];
  const index = db.tickets.findIndex((t: any) => t.id === req.params.id);
  if (index !== -1) {
    const newReply = {
      sender: req.body.sender || "Support",
      text: req.body.text,
      timestamp: new Date().toISOString()
    };
    db.tickets[index].replies.push(newReply);
    
    // Auto mark ticket solved if support agent replies
    if (newReply.sender === "Support") {
      db.tickets[index].status = "Resolved";
    } else {
      db.tickets[index].status = "Open";
    }
    
    writeDB(db);
    res.status(201).json(db.tickets[index]);
  } else {
    res.status(404).json({ error: "Ticket not found" });
  }
});

// --- FAQS ---
app.get("/api/faqs", (req, res) => {
  const db = readDB();
  res.json(db.faqs || []);
});

app.post("/api/faqs", (req, res) => {
  const db = readDB();
  const newFaq = {
    id: "faq-" + (Date.now() + Math.floor(Math.random() * 10)),
    question: req.body.question,
    answer: req.body.answer,
    category: req.body.category || "General"
  };
  db.faqs = db.faqs || [];
  db.faqs.push(newFaq);
  writeDB(db);
  res.status(201).json(newFaq);
});

// --- NOTIFICATIONS ---
app.get("/api/notifications", (req, res) => {
  const db = readDB();
  res.json(db.notifications || []);
});

app.post("/api/notifications", (req, res) => {
  const db = readDB();
  const newNotif = {
    id: "not-" + Math.floor(100 + Math.random() * 900),
    type: req.body.type || "Email",
    recipient: req.body.recipient,
    title: req.body.title,
    body: req.body.body,
    sentAt: new Date().toISOString()
  };
  db.notifications = db.notifications || [];
  db.notifications.unshift(newNotif);
  writeDB(db);
  res.status(201).json(newNotif);
});


// --- AI REJECTION / RECOMMENDATION API using @google/genai ---
app.post("/api/recommend/festival", async (req, res) => {
  const { festival, budget, maxProductsCount } = req.body;
  if (!festival) {
    return res.status(400).json({ error: "Missing 'festival' in body" });
  }

  const db = readDB();
  const availableProductsSummary = (db.products || []).map((p: any) => {
    return `- [ID: ${p.id}] ${p.name} (Category: ${p.category}, Price: Rs. ${p.price} per ${p.unit}, Stock: ${p.stock} units left, Description: ${p.description})`;
  }).join("\n");

  const prompt = `You are the chief Festival Combo curator at Sharadha Stores.
A customer is requesting a custom combo package for the festival: "${festival}" with a maximum budget limits of Rs. ${budget || "Unlimited"}.
Please select from our available catalog the most traditional and harmonized products to compile an amazing, highly thematic combo package (max ${maxProductsCount || 4} unique items).

Our actual inventory catalog of available items:
${availableProductsSummary}

Please structure and output your response in STRICTRULY valid JSON format conforming to the schema below. Keep descriptions warm, traditional and appetizing.

Required JSON format:
{
  "comboName": "A brilliant highly spiritual or celebration name for this bundle",
  "theme": "Specify Diwali, Dussehra, Ganesh Chaturthi, Holi or Generic / Celebration",
  "selectedProducts": [
    { "productId": "p1", "quantity": 1, "reason": "Traditional pairing reason" }
  ],
  "tagline": "A high-conversion festive promo caption/tagline",
  "aiRecommendedPrice": 1250,
  "description": "Appetizing cohesive description of the bundle with notes on the traditional values of these matching sweets and decorations"
}

Respond ONLY with the JSON, do not wrap in markdown or backticks.`;

  try {
    if (ai) {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });
      const text = response.text || "{}";
      const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanedText);
      res.json(parsed);
    } else {
      throw new Error("Gemini AI Client is not initialized.");
    }
  } catch (error) {
    console.error("Gemini combination generation fell back to rule-based fallback:", error);
    // Mock robust fallback system
    const db = readDB();
    const sorted = [...(db.products || [])].sort((a, b) => b.stock - a.stock);
    const subset = sorted.slice(0, 3);
    const sumPrice = subset.reduce((acc, curr) => acc + curr.price, 0);
    const discountPrice = Math.round(sumPrice * 0.9);
    
    res.json({
      comboName: `${festival} Classic Mangal Combo`,
      theme: festival.includes("Diwali") ? "Diwali" : festival.includes("Ganesh") ? "Ganesh Chaturthi" : festival.includes("Dussehra") ? "Dussehra" : "Generic / Celebration",
      selectedProducts: subset.map(p => ({
        productId: p.id,
        quantity: 1,
        reason: `${p.name} is a high-demand favorite. Perfect for hosting loved ones during ${festival}.`
      })),
      tagline: `Cherish the divinity of ${festival} with handpicked signature delicacies!`,
      aiRecommendedPrice: discountPrice,
      description: `A masterfully combined celebration box featuring traditional selection of ${subset.map(p => p.name).join(", ")}. Perfect for corporate gifts or household hospitality.`
    });
  }
});

app.post("/api/recommend/frequently-bought", async (req, res) => {
  const { currentProductIds } = req.body;
  const db = readDB();
  const currentProducts = (db.products || []).filter((p: any) => currentProductIds?.includes(p.id));
  const otherProducts = (db.products || []).filter((p: any) => !currentProductIds?.includes(p.id));

  const prompt = `You are a shopping recommendation assistant for Sharadha Stores.
The user has added these items to their custom festive combo:
${currentProducts.map(p => `- ${p.name} (${p.category})`).join("\n")}

Please select up to 3 complementary products from this other pool to suggest to the user to make their combo richer:
${otherProducts.map(p => `- [ID: ${p.id}] ${p.name} (Category: ${p.category}, Price: Rs. ${p.price}, Description: ${p.description})`).join("\n")}

Please suggest the standard accessories (such as oil lamps for sweets or sweets to balance savory snacks) that customers frequently buy together.
Structure and output your response in STRICTRULY valid JSON format conforming to the schema:
[
  { "productId": "ID", "suggestionReason": "One short sentence why this matches perfectly with the current selection" }
]
Respond ONLY with the JSON array, do not wrap in backticks.`;

  try {
    if (ai) {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });
      const text = response.text || "[]";
      const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      res.json(parsed);
    } else {
      throw new Error("No Gemini initialized");
    }
  } catch (error) {
    console.error("Frequently bought together fallback:", error);
    // rule-based fallback
    const suggestions = otherProducts.slice(0, 2).map(p => ({
      productId: p.id,
      suggestionReason: `Customers who love original flavors frequently add ${p.name} for a balanced taste.`
    }));
    res.json(suggestions);
  }
});

app.post("/api/recommend/marketing", async (req, res) => {
  const { comboName, description, theme } = req.body;
  const prompt = `You are an elite copywriter at Sharadha Stores.
Create an awesome promotional marketing description and email/SMS/WhatsApp teaser for a combo pack named "${comboName || "Traditional Sweets Chest"}" themed around "${theme || "Festivals"}".
Describe the rich aroma of pure desi ghee, the divine environment of holy rituals, and encourage the reader to order bulk/gift to parents.
Structure and output your response in STRICTRULY valid JSON format:
{
  "whatsappTeaser": "A delightful emojis-rich WhatsApp teaser under 120 words with order link",
  "facebookCaption": "Instagrammable sparkling caption with celebratory hashtags",
  "giftCardNoteSuggestion": "Warm emotional gift greeting text they can append inside the box"
}
Respond ONLY with the JSON.`;

  try {
    if (ai) {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });
      const text = response.text || "{}";
      const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      res.json(parsed);
    } else {
      throw new Error("No Gemini initialized");
    }
  } catch (error) {
    console.error("Marketing copy fallback:", error);
    res.json({
      whatsappTeaser: `🌟 *Celebrate with Sharadha Stores!* 🌟\nDouble the smiles this season with our festive custom-branded "${comboName || "Traditional Sweets Chest"}". Perfectly made with wood-pressed oil and pure desi ghee! Order now and get same-day delivery right to your door! 🪔✨ Link: https://sharadhastores.com`,
      facebookCaption: `Bring the divine light of ${theme || "Festive"} blessings to your home. Organic ingredients curated painstakingly into premium custom combo packs. Order bulk for corporate wellness or family! 📦❤️ #CustomFestivalPack #DesiGheeSweets #SharadhaStores`,
      giftCardNoteSuggestion: `May this season of celestial celebrations bless your home with unyielding abundance, good health, and delicious memories. Packaged especially for you by the traditional chefs of Sharadha Stores.`
    });
  }
});


// Vite middleware integration for live preview
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Festival combo system server running on http://localhost:${PORT}`);
  });
}

startServer();
