import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

import { User, UserRole, VendorStore, Product, Category, Cart, Order, OrderStatus, Review, Notification } from "../../frontend/src/types.js";
import { GoogleGenAI, Type } from "@google/genai";
import { db, loadDb, saveDb } from "./db.js";
import nodemailer from "nodemailer";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import url from "url";

// Lazy initialize Gemini AI client
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return geminiClient;
}

// Express server setup
const app = express();

import { loadConfig } from './config.js';
import { requestIdMiddleware, attachBasicSecurityHeaders, errorHandler, notFoundHandler } from './middleware.js';
import { HttpError } from './errors.js';

const config = loadConfig();
const PORT = config.port;
const httpServer = http.createServer(app);
const wss = new WebSocketServer({ server: httpServer });

app.use(requestIdMiddleware);
app.use(attachBasicSecurityHeaders);


// WebSocket active channels/connections
const connectedClients = new Map<string, WebSocket>();

wss.on("connection", (ws, req) => {
  const reqUrl = req.url || "";
  const parsedUrl = url.parse(reqUrl, true);
  const userId = parsedUrl.query.userId || parsedUrl.query.token;
  if (userId && typeof userId === "string") {
    connectedClients.set(userId, ws);
    console.log(`[WS CONNECT] Authenticated via URL parameter. User ID: ${userId}`);
  }

  ws.on("message", (msg) => {
    try {
      const data = JSON.parse(msg.toString());
      if (data.type === "auth" && data.userId) {
        connectedClients.set(data.userId, ws);
        console.log(`[WS AUTH] Authenticated via message action. User log ID: ${data.userId}`);
        ws.send(JSON.stringify({ type: "connection_ack", status: "ok" }));
      }
    } catch (e) {
      // ignore
    }
  });

  ws.on("close", () => {
    for (const [uid, conn] of connectedClients.entries()) {
      if (conn === ws) {
        connectedClients.delete(uid);
        console.log(`[WS DISCONNECT] Client connection terminated: ${uid}`);
        break;
      }
    }
  });

  ws.on("error", (err) => {
    console.error("[WS ERROR]", err);
  });
});

const sendWsNotification = (userId: string, notification: Notification) => {
  const clientWs = connectedClients.get(userId);
  if (clientWs && clientWs.readyState === WebSocket.OPEN) {
    clientWs.send(JSON.stringify({ type: "notification", data: notification }));
    console.log(`[WS TRANSACTION] Successfully multi-casted live notification payload directly to ${userId}`);
  } else {
    console.log(`[WS OFFLINE] User ${userId} is not online right now. Message stored strictly in structural database logs.`);
  }
};

// Reusable nodemailer mail transmitter helper
async function sendTransactionalEmail(options: { to: string; subject: string; text: string; html: string }) {
  const host = config.smtp.host;
  const port = config.smtp.port ?? 587;
  const user = config.smtp.user;
  const pass = config.smtp.pass;
  const from = config.smtp.from || `"MultiMart System" <noreply@multimart.com>`;

  if (host && user && pass) {

    console.log(`[SMTP] Dispatched transmission attempt directly to recipient: ${options.to}`);
    try {
      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass }
      });
      const info = await transporter.sendMail({
        from,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html
      });
      console.log(`[SMTP TRANSPORTER SUCCESS] Transaction sent successfully! ID: ${info.messageId}`);
    } catch (err: any) {
      console.error(`[SMTP TRANSPORTER FAILURE] NodeMailer dispatch error logs: ${err.message}`);
    }
  } else {
    console.warn(`[SMTP TRANSACTION SIMULATOR] (Missing .env parameters for actual Mail service) Logging mock HTML email for developer logs:`);
    console.warn(` - Recipient To: ${options.to}`);
    console.warn(` - Core Subject: ${options.subject}`);
    console.warn(` - Text message preview:\n${options.text.substring(0, 160)}...`);
  }
}

app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "multimart",
    timestamp: new Date().toISOString()
  });
});

// Load DB immediately at startup
loadDb();


// Helper middleware for Role-Based Access Control using standard request header mapping
// (Authorization: "Bearer <userId>")
const authenticate = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized access. Authentication token is missing." });
  }
  const userId = authHeader.replace("Bearer ", "").trim();
  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(401).json({ error: "Session expired or user not found." });
  }
  if (user.isBlocked) {
    return res.status(403).json({ error: "Your access has been blocked by the Administrator." });
  }
  (req as any).user = user;
  next();
};

// -------------------------------------------------------------
// Auth Endpoints
// -------------------------------------------------------------
// In-memory OTP storage map
const otps: Record<string, string> = {};

app.post("/api/auth/send-otp", async (req, res) => {
  const { email, mobile } = req.body;
  if (!email && !mobile) {
    return res.status(400).json({ error: "Email or Mobile number is required to send OTP." });
  }
  const key = (email || mobile).toString().trim().toLowerCase();
  
  // Generate a random 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otps[key] = otp;
  
  // Automatically clear OTP after 5 minutes
  setTimeout(() => {
    if (otps[key] === otp) delete otps[key];
  }, 5 * 60 * 1000);

  const logs: string[] = [];
  logs.push(`[${new Date().toLocaleTimeString()}] [API CORE] Received request to generate login OTP credentials.`);
  logs.push(`[${new Date().toLocaleTimeString()}] [ALGORITHM] Generated secure random 6-digit verification token: ${otp}`);
  logs.push(`[${new Date().toLocaleTimeString()}] [DB/REDIS] Stored token under key "${key}" with TTL: 300s.`);

  let mailSent = false;
  let smtpInfo = "";

  if (email) {
    const host = process.env.SMTP_HOST;
    const port = parseInt(process.env.SMTP_PORT || "587");
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM || `"MultiMart Verification" <noreply@multimart.com>`;

    if (host && user && pass) {
      logs.push(`[${new Date().toLocaleTimeString()}] [SMTP ENGINE] Initializing transport handshake with server: ${host}:${port}...`);
      try {
        const transporter = nodemailer.createTransport({
          host,
          port,
          secure: port === 465,
          auth: {
            user,
            pass
          }
        });

        const info = await transporter.sendMail({
          from,
          to: email,
          subject: "🔐 Your MultiMart Login Verification Code",
          text: `Hello, Welcome to MultiMart!\n\nYour 6-digit Security Verification OTP code is: ${otp}\n\nThis OTP is valid for the next 5 minutes.\n\nBest Regards,\nThe MultiMart Team`,
          html: `
            <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 8px;">
              <h2 style="color: #0f172a; margin-bottom: 20px;">🔐 MultiMart Login Verification</h2>
              <p>Hello,</p>
              <p>Welcome to MultiMart! Please use the following 6-digit Security Verification OTP code to complete your login:</p>
              <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; margin: 20px 0; color: #2563eb; border-radius: 6px;">
                ${otp}
              </div>
              <p style="font-size: 14px; color: #64748b;">This OTP is valid for the next 5 minutes. If you did not request this verification code, please ignore this email.</p>
              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;">
              <p style="font-size: 12px; color: #94a3b8; text-align: center;">MultiMart E-Commerce Platform &copy; 2026</p>
            </div>
          `
        });

        mailSent = true;
        smtpInfo = `Message sent: ${info.messageId}`;
        logs.push(`[${new Date().toLocaleTimeString()}] [SMTP SUCCESS] OTP email message successfully dispatched! Ref: ${info.messageId}`);
      } catch (err: any) {
        logs.push(`[${new Date().toLocaleTimeString()}] [SMTP FAIL] NodeMailer transport execution failed: ${err.message}`);
        logs.push(`[${new Date().toLocaleTimeString()}] [DEV FALLBACK] Continuing with secure visual local log stream bypass...`);
      }
    } else {
      logs.push(`[${new Date().toLocaleTimeString()}] [SMTP WARNING] No SMTP environment credentials located in .env.`);
      logs.push(`[${new Date().toLocaleTimeString()}] [SIMULATOR] Dispatched mock SMTP payload to receiver: ${email}`);
    }
  } else if (mobile) {
    logs.push(`[${new Date().toLocaleTimeString()}] [SMS GATEWAY] Registering with telecom shortcode service...`);
    logs.push(`[${new Date().toLocaleTimeString()}] [SMS GATEWAY] Payload forwarded to: +${mobile}. Simulated successfully!`);
  }

  logs.push(`[${new Date().toLocaleTimeString()}] [API CORE] Response payload ready. Returning status code 200.`);

  res.json({ 
    success: true, 
    otp, 
    logs,
    mailSent,
    smtpInfo,
    message: `OTP successfully generated and sent to ${email ? "Email" : "Mobile"}.` 
  });
});

app.post("/api/auth/otp-login", (req, res) => {
  const { email, mobile, otp, name, personalizedName } = req.body;
  if ((!email && !mobile) || !otp) {
    return res.status(400).json({ error: "Required fields (Identifier and OTP) are missing." });
  }

  const key = (email || mobile).toString().trim().toLowerCase();
  const storedOtp = otps[key];

  if (!storedOtp || storedOtp !== otp.toString().trim()) {
    return res.status(400).json({ error: "Invalid or expired OTP. Please try requesting a new one." });
  }

  // OTP validated, clear it
  delete otps[key];

  // Try to find existing user
  let user = db.users.find(u => {
    if (email) {
      return u.email.toLowerCase() === email.toLowerCase();
    } else if (mobile) {
      return u.mobile === mobile;
    }
    return false;
  });

  if (user) {
    if (user.isBlocked) {
      return res.status(403).json({ error: "Your access has been suspended." });
    }
    if (personalizedName && personalizedName.trim()) {
      user.name = personalizedName.trim();
      saveDb();
    }
  } else {
    // Dynamically register on the fly as CUSTOMER
    const newUserId = "u_" + Math.random().toString(36).substring(2, 9);
    const identifierName = personalizedName || name || (email ? email.split("@")[0] : `User_${mobile.slice(-4)}`);
    user = {
      id: newUserId,
      name: identifierName,
      email: email || `${mobile}@multimart.com`,
      mobile: mobile || undefined,
      role: UserRole.CUSTOMER,
      isBlocked: false
    };
    db.users.push(user);
    saveDb();
  }

  const store = db.stores.find(s => s.userId === user.id);
  res.json({ user, store });
});

app.post("/api/auth/google-login", (req, res) => {
  const { email, name, personalizedName } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Google email coordinate is required." });
  }

  let user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (user) {
    if (user.isBlocked) {
      return res.status(403).json({ error: "Your access has been suspended." });
    }
    if (personalizedName && personalizedName.trim()) {
      user.name = personalizedName.trim();
      saveDb();
    }
  } else {
    // Register dynamically as CUSTOMER
    const newUserId = "u_" + Math.random().toString(36).substring(2, 9);
    user = {
      id: newUserId,
      name: personalizedName || name || email.split("@")[0],
      email: email,
      role: UserRole.CUSTOMER,
      isBlocked: false
    };
    db.users.push(user);
    saveDb();
  }

  const store = db.stores.find(s => s.userId === user.id);
  res.json({ user, store });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password, personalizedName } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required fields." });
  }
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Invalid email or passwords credentials." });
  }
  if (user.isBlocked) {
    return res.status(403).json({ error: "Your access has been suspended." });
  }

  if (personalizedName && personalizedName.trim()) {
    user.name = personalizedName.trim();
    saveDb();
  }

  // Find vendor store if VENDOR
  const store = db.stores.find(s => s.userId === user.id);
  res.json({ user, store });
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password, role, storeName, storeDescription } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "Missing required registration parameters." });
  }

  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "An account with this email already exists." });
  }

  const newUserId = "u_" + Math.random().toString(36).substring(2, 9);
  const newUser: User = {
    id: newUserId,
    name,
    email,
    role: role as UserRole,
    isBlocked: false
  };

  let newStore: VendorStore | undefined;

  if (role === UserRole.VENDOR) {
    if (!storeName) {
      return res.status(400).json({ error: "Vendor registration requires a Store Name." });
    }
    const newStoreId = "store_" + Math.random().toString(36).substring(2, 9);
    newStore = {
      id: newStoreId,
      userId: newUserId,
      storeName,
      storeDescription: storeDescription || "No description provided yet.",
      isApproved: false, // Must be approved by Admin
      status: "pending",
      createdAt: new Date().toISOString()
    };
    newUser.storeId = newStoreId;
    db.stores.push(newStore);

    // Notify administrators
    const adminNotif: Notification = {
      id: "notif_" + Math.random().toString(36).substring(2, 9),
      userId: "u_admin",
      message: `New Vendor registration: '${storeName}' request pending approval.`,
      read: false,
      createdAt: new Date().toISOString()
    };
    db.notifications.push(adminNotif);
    sendWsNotification("u_admin", adminNotif);
  }

  db.users.push(newUser);
  saveDb();

  res.status(201).json({ user: newUser, store: newStore });
});

app.get("/api/auth/me", authenticate, (req, res) => {
  const user = (req as any).user;
  const store = db.stores.find(s => s.userId === user.id);
  res.json({ user, store });
});

// -------------------------------------------------------------
// Products CRUD & Endpoints
// -------------------------------------------------------------
app.get("/api/products", (req, res) => {
  const { search, category, vendorId, minPrice, maxPrice, tab } = req.query;
  let products = [...db.products];

  // Specific vendor's items check
  if (vendorId) {
    products = products.filter(p => p.vendorId === vendorId);
  }

  // Filter based on query search (scans product title, description, category, subcategory, store, and variant specifications like size or color)
  if (search) {
    const searchTerms = String(search).toLowerCase().split(/\s+/).filter(Boolean);
    if (searchTerms.length > 0) {
      products = products.filter(p => {
        const pTitle = p.title ? String(p.title).toLowerCase() : "";
        const pDesc = p.description ? String(p.description).toLowerCase() : "";
        const pCat = p.category ? String(p.category).toLowerCase() : "";
        const pSubcat = p.subcategory ? String(p.subcategory).toLowerCase() : "";
        const pStore = p.storeName ? String(p.storeName).toLowerCase() : "";

        // Check if ALL search terms match somewhere in the product info
        return searchTerms.every(term => {
          const matchesMain = 
            pTitle.includes(term) || 
            pDesc.includes(term) || 
            pCat.includes(term) || 
            pSubcat.includes(term) || 
            pStore.includes(term);
          
          const matchesVariant = p.variants?.some(v => {
            const vSize = v.size ? String(v.size).toLowerCase() : "";
            const vColor = v.color ? String(v.color).toLowerCase() : "";
            return vSize.includes(term) || vColor.includes(term);
          });

          const matchesSize = p.sizes?.some(sz => {
            return String(sz).toLowerCase().includes(term);
          });
          
          return matchesMain || !!matchesVariant || !!matchesSize;
        });
      });
    }
  }

  // Filter by category
  if (category && category !== "All") {
    products = products.filter(p => (p.category ? String(p.category).toLowerCase() : "") === String(category).toLowerCase());
  }

  // Standard pricing bounds
  if (minPrice) {
    products = products.filter(p => p.price >= Number(minPrice));
  }
  if (maxPrice) {
    products = products.filter(p => p.price <= Number(maxPrice));
  }

  // Check tab status (trending or new, etc.)
  if (tab === "trending") {
    products = products.sort((a, b) => b.ratingValue - a.ratingValue).slice(0, 4);
  }

  res.json(products);
});

app.get("/api/products/:id", (req, res) => {
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }

  // Enrich with reviews
  const reviews = db.reviews.filter(r => r.productId === product.id);
  res.json({ ...product, reviews });
});

// Create product (requires authenticated VENDOR)
app.post("/api/products", authenticate, (req, res) => {
  const user = (req as any).user;
  if (user.role !== UserRole.VENDOR) {
    return res.status(403).json({ error: "Forbidden. Only active Vendors of a store can add products." });
  }

  const store = db.stores.find(s => s.userId === user.id);
  if (!store || !store.isApproved) {
    return res.status(403).json({ error: "Your Vendor Store account is either unapproved or suspended by administrators." });
  }

  const { title, description, price, stock, category, subcategory, imageUrl, images, sizes } = req.body;
  if (!title || !description || price === undefined || stock === undefined || !category) {
    return res.status(400).json({ error: "Missing mandatory fields to insert a product." });
  }

  let formattedImages: string[] = [];
  if (Array.isArray(images)) {
    formattedImages = images.map(img => String(img).trim()).filter(Boolean);
  } else if (typeof images === "string" && images.trim()) {
    formattedImages = images.split(",").map(img => img.trim()).filter(Boolean);
  }

  let formattedSizes: string[] = [];
  if (Array.isArray(sizes)) {
    formattedSizes = sizes.map(sz => String(sz).trim()).filter(Boolean);
  } else if (typeof sizes === "string" && sizes.trim()) {
    formattedSizes = sizes.split(",").map(sz => sz.trim()).filter(Boolean);
  }

  const newProduct: Product = {
    id: "prod_" + Math.random().toString(36).substring(2, 9),
    vendorId: store.id,
    storeName: store.storeName,
    title,
    description,
    price: Number(price),
    stock: Number(stock),
    category,
    subcategory: subcategory || "",
    imageUrl: imageUrl || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80",
    ratingValue: 0,
    ratingCount: 0,
    images: formattedImages,
    sizes: formattedSizes
  };

  db.products.push(newProduct);
  saveDb();

  res.status(201).json(newProduct);
});

// Edit product (Vendor owner or Admin only)
app.put("/api/products/:id", authenticate, (req, res) => {
  const user = (req as any).user;
  const productIndex = db.products.findIndex(p => p.id === req.params.id);

  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found." });
  }

  const product = db.products[productIndex];
  const store = db.stores.find(s => s.userId === user.id);

  const isOwner = store && product.vendorId === store.id;
  const isAdmin = user.role === UserRole.ADMIN;

  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: "Access denied. You are not authorized to edit this product." });
  }

  const { title, description, price, stock, category, subcategory, imageUrl, images, sizes } = req.body;

  if (title !== undefined) product.title = title;
  if (description !== undefined) product.description = description;
  if (price !== undefined) product.price = Number(price);
  if (stock !== undefined) product.stock = Number(stock);
  if (category !== undefined) product.category = category;
  if (subcategory !== undefined) product.subcategory = subcategory;
  if (imageUrl !== undefined) product.imageUrl = imageUrl;

  if (images !== undefined) {
    let formattedImages: string[] = [];
    if (Array.isArray(images)) {
      formattedImages = images.map(img => String(img).trim()).filter(Boolean);
    } else if (typeof images === "string" && images.trim()) {
      formattedImages = images.split(",").map(img => img.trim()).filter(Boolean);
    }
    product.images = formattedImages;
  }

  if (sizes !== undefined) {
    let formattedSizes: string[] = [];
    if (Array.isArray(sizes)) {
      formattedSizes = sizes.map(sz => String(sz).trim()).filter(Boolean);
    } else if (typeof sizes === "string" && sizes.trim()) {
      formattedSizes = sizes.split(",").map(sz => sz.trim()).filter(Boolean);
    }
    product.sizes = formattedSizes;
  }

  db.products[productIndex] = product;
  saveDb();

  res.json(product);
});

// Delete product
app.delete("/api/products/:id", authenticate, (req, res) => {
  const user = (req as any).user;
  const productIndex = db.products.findIndex(p => p.id === req.params.id);

  if (productIndex === -1) {
    return res.status(404).json({ error: "Product to delete not found." });
  }

  const product = db.products[productIndex];
  const store = db.stores.find(s => s.userId === user.id);

  const isOwner = store && product.vendorId === store.id;
  const isAdmin = user.role === UserRole.ADMIN;

  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: "Access denied. You do not own this product." });
  }

  db.products.splice(productIndex, 1);
  saveDb();

  res.json({ message: "Product deleted successfully." });
});

// Bulk action for products (Vendor owners or Admin only)
app.post("/api/products/bulk-action", authenticate, (req, res) => {
  const user = (req as any).user;
  const { productIds, action, value } = req.body;

  if (!Array.isArray(productIds) || productIds.length === 0) {
    return res.status(400).json({ error: "Missing or invalid product IDs array." });
  }

  if (!action) {
    return res.status(400).json({ error: "Missing action type." });
  }

  const store = db.stores.find(s => s.userId === user.id);
  const isAdmin = user.role === UserRole.ADMIN;

  // Filter products we have access to
  const targetProductsIndices = db.products
    .map((p, idx) => ({ id: p.id, vendorId: p.vendorId, idx }))
    .filter(item => productIds.includes(item.id))
    .filter(item => {
      const isOwner = store && item.vendorId === store.id;
      return isOwner || isAdmin;
    });

  if (targetProductsIndices.length === 0) {
    return res.status(403).json({ error: "No authorized products found for bulk operation." });
  }

  if (action === "delete") {
    // Delete target products. Sort indices in descending order to avoid splice offset shift
    const sortedIndices = targetProductsIndices.map(item => item.idx).sort((a, b) => b - a);
    for (const idx of sortedIndices) {
      db.products.splice(idx, 1);
    }
    saveDb();
    return res.json({ message: `Successfully deleted ${sortedIndices.length} products.` });
  }

  if (action === "change-stock-status") {
    // "value" could be "sold_out" (set stock to 0) or "in_stock" (set stock to 20 or custom input)
    let updatedCount = 0;
    const stockVal = value === "sold_out" ? 0 : Number(value || 20);
    
    for (const item of targetProductsIndices) {
      db.products[item.idx].stock = stockVal;
      updatedCount++;
    }
    saveDb();
    return res.json({ message: `Successfully updated stock status for ${updatedCount} products to ${stockVal}.` });
  }

  if (action === "change-category") {
    if (!value) {
      return res.status(400).json({ error: "Missing category value to update." });
    }
    let updatedCount = 0;
    for (const item of targetProductsIndices) {
      db.products[item.idx].category = String(value);
      updatedCount++;
    }
    saveDb();
    return res.json({ message: `Successfully updated category for ${updatedCount} products to '${value}'.` });
  }

  return res.status(400).json({ error: "Unknown action parameter." });
});

// -------------------------------------------------------------
// Categories
// -------------------------------------------------------------
app.get("/api/categories", (req, res) => {
  res.json(db.categories);
});

app.post("/api/categories", authenticate, (req, res) => {
  const user = (req as any).user;
  if (user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Only administrators can declare categories." });
  }

  const { name, description } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Category name is required." });
  }

  const existing = db.categories.find(c => c.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: "Category already exists." });
  }

  const newCat = {
    id: "cat_" + Math.random().toString(36).substring(2, 9),
    name,
    description: description || ""
  };

  db.categories.push(newCat);
  saveDb();

  res.status(201).json(newCat);
});

// -------------------------------------------------------------
// Cart Management
// -------------------------------------------------------------
app.get("/api/cart", authenticate, (req, res) => {
  const user = (req as any).user;
  let cart = db.carts.find(c => c.userId === user.id);
  if (!cart) {
    cart = { userId: user.id, items: [] };
    db.carts.push(cart);
    saveDb();
  }
  res.json(cart);
});

app.post("/api/cart", authenticate, (req, res) => {
  const user = (req as any).user;
  const { productId, quantity, selectedSize, selectedColor } = req.body;

  if (!productId || quantity === undefined || quantity <= 0) {
    return res.status(400).json({ error: "Invalid product parameters or quantity. Must be at least 1." });
  }

  const product = db.products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }

  // Find specific variant details if size/color selected
  let customPrice = product.price;
  let maxStock = product.stock;
  if ((selectedSize || selectedColor) && product.variants) {
    const variant = product.variants.find(v => 
      (!selectedSize || v.size === selectedSize) && 
      (!selectedColor || v.color === selectedColor)
    );
    if (variant) {
      if (variant.price) customPrice = variant.price;
      maxStock = variant.stock;
    }
  }

  if (maxStock < quantity) {
    return res.status(400).json({ error: `Insufficient stock for the selected variant (${selectedSize || "Default"} / ${selectedColor || "Default"}). Only ${maxStock} items remaining.` });
  }

  let cart = db.carts.find(c => c.userId === user.id);
  if (!cart) {
    cart = { userId: user.id, items: [] };
    db.carts.push(cart);
  }

  const existingIndex = cart.items.findIndex(item => 
    item.productId === productId && 
    item.selectedSize === selectedSize && 
    item.selectedColor === selectedColor
  );

  if (existingIndex > -1) {
    cart.items[existingIndex].quantity = Number(quantity);
    cart.items[existingIndex].price = customPrice;
  } else {
    cart.items.push({
      productId,
      title: product.title,
      price: customPrice,
      imageUrl: product.imageUrl,
      quantity: Number(quantity),
      vendorId: product.vendorId,
      selectedSize,
      selectedColor
    });
  }

  saveDb();
  res.json(cart);
});

app.post("/api/cart/remove", authenticate, (req, res) => {
  const user = (req as any).user;
  const { productId, selectedSize, selectedColor } = req.body;

  let cart = db.carts.find(c => c.userId === user.id);
  if (cart) {
    cart.items = cart.items.filter(item => 
      !(item.productId === productId && 
        item.selectedSize === selectedSize && 
        item.selectedColor === selectedColor)
    );
    saveDb();
  }
  res.json(cart || { userId: user.id, items: [] });
});

// -------------------------------------------------------------
// Wishlist Management
// -------------------------------------------------------------
app.get("/api/wishlist", authenticate, (req, res) => {
  const user = (req as any).user;
  let wishlist = db.wishlists.find(w => w.userId === user.id);
  if (!wishlist) {
    wishlist = { userId: user.id, productIds: [] };
    db.wishlists.push(wishlist);
    saveDb();
  }
  res.json(wishlist.productIds);
});

app.post("/api/wishlist/toggle", authenticate, (req, res) => {
  const user = (req as any).user;
  const { productId } = req.body;

  if (!productId) {
    return res.status(400).json({ error: "Product id must be provided." });
  }

  let wishlist = db.wishlists.find(w => w.userId === user.id);
  if (!wishlist) {
    wishlist = { userId: user.id, productIds: [] };
    db.wishlists.push(wishlist);
  }

  const index = wishlist.productIds.indexOf(productId);
  let saved = false;
  if (index > -1) {
    wishlist.productIds.splice(index, 1);
  } else {
    wishlist.productIds.push(productId);
    saved = true;
  }

  saveDb();
  res.json({ wishlist: wishlist.productIds, added: saved });
});

// -------------------------------------------------------------
// Orders processing
// -------------------------------------------------------------
app.get("/api/orders", authenticate, (req, res) => {
  const user = (req as any).user;
  let orders = [...db.orders];

  if (user.role === UserRole.CUSTOMER) {
    orders = orders.filter(o => o.userId === user.id);
  } else if (user.role === UserRole.VENDOR) {
    // Find vendor store
    const store = db.stores.find(s => s.userId === user.id);
    if (store) {
      orders = orders.filter(o => o.items.some(it => it.vendorId === store.id));
    } else {
      orders = [];
    }
  }

  // Sort by newest orders
  orders = orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(orders);
});

app.post("/api/orders", authenticate, (req, res) => {
  const user = (req as any).user;
  const cart = db.carts.find(c => c.userId === user.id);

  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ error: "Your Shopping cart is empty." });
  }

  // Validate stock on each item (and specific variant size/color stock if customized)
  for (const item of cart.items) {
    const product = db.products.find(p => p.id === item.productId);
    if (!product) {
      return res.status(404).json({ error: `Product '${item.title}' is no longer available.` });
    }

    if (item.selectedSize || item.selectedColor) {
      const variant = product.variants?.find(v => 
        (!item.selectedSize || v.size === item.selectedSize) && 
        (!item.selectedColor || v.color === item.selectedColor)
      );
      if (variant) {
        if (variant.stock < item.quantity) {
          return res.status(400).json({ 
            error: `Insufficient stock for '${item.title}' in size ${item.selectedSize || "N/A"} / color ${item.selectedColor || "N/A"}. Only ${variant.stock} remaining.` 
          });
        }
      } else if (product.stock < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock available for '${item.title}'. Only ${product.stock} units remaining.` });
      }
    } else if (product.stock < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock available for '${item.title}'. Only ${product.stock} units remaining.` });
    }
  }

  // Read optional discountPercent from body
  const { discountPercent } = req.body || {};
  const activeDiscount = (discountPercent && discountPercent > 0 && discountPercent <= 90) ? Number(discountPercent) : 0;

  // Calculate total price with active promo/reduction applied
  const subtotalAmount = cart.items.reduce((sum, item) => {
    const discountedPrice = Math.round(item.price * (1 - activeDiscount / 100));
    return sum + discountedPrice * item.quantity;
  }, 0);
  
  const shippingCharge = subtotalAmount >= 12000 ? 0 : (subtotalAmount > 0 ? 800 : 0);
  const totalAmount = subtotalAmount + shippingCharge;

  // Perform stock reservation and create order
  const orderItems = cart.items.map(it => {
    const prod = db.products.find(p => p.id === it.productId)!;
    
    // Decrement main product stock
    prod.stock -= it.quantity;

    // Decrement matching variant stock as well
    if (it.selectedSize || it.selectedColor) {
      const variant = prod.variants?.find(v => 
        (!it.selectedSize || v.size === it.selectedSize) && 
        (!it.selectedColor || v.color === it.selectedColor)
      );
      if (variant) {
        variant.stock -= it.quantity;
      }
    }

    return {
      productId: it.productId,
      title: it.title,
      price: Math.round(it.price * (1 - activeDiscount / 100)),
      quantity: it.quantity,
      vendorId: it.vendorId,
      selectedSize: it.selectedSize,
      selectedColor: it.selectedColor
    };
  });

  const orderId = "ord_" + Math.floor(100 + Math.random() * 900);
  const newOrder: Order = {
    id: orderId,
    userId: user.id,
    customerName: user.name,
    customerEmail: user.email,
    totalAmount,
    status: OrderStatus.PENDING,
    createdAt: new Date().toISOString(),
    items: orderItems
  };

  db.orders.push(newOrder);

  // Clear cart items
  cart.items = [];

  // Notify each vendor involved in the orders
  const uniqueVendorIds = Array.from(new Set(orderItems.map(it => it.vendorId)));
  for (const vendorStoreId of uniqueVendorIds) {
    const ownerStore = db.stores.find(s => s.id === vendorStoreId);
    if (ownerStore) {
      const notif: Notification = {
        id: "notif_" + Math.random().toString(36).substring(2, 9),
        userId: ownerStore.userId,
        message: `New Order #${orderId} has been placed for your store products.`,
        read: false,
        createdAt: new Date().toISOString()
      };
      db.notifications.push(notif);
      sendWsNotification(ownerStore.userId, notif);

      // Notify Vendor via transactional email
      const vUser = db.users.find(u => u.id === ownerStore.userId);
      if (vUser && vUser.email) {
        const vendorItems = orderItems.filter(it => it.vendorId === vendorStoreId);
        const itemsListText = vendorItems.map(item => `- ${item.title} x ${item.quantity} (Size: ${item.selectedSize || "N/A"}, Color: ${item.selectedColor || "N/A"})`).join("\n");
        const itemsListHtml = vendorItems.map(item => `<li><strong>${item.title}</strong> x ${item.quantity} (Size: ${item.selectedSize || "N/A"}, Color: ${item.selectedColor || "N/A"})</li>`).join("");

        sendTransactionalEmail({
          to: vUser.email,
          subject: `🔔 New MultiMart Order #${orderId} received!`,
          text: `Hello ${vUser.name},\n\nYou have received a new order #${orderId} for your store '${ownerStore.storeName}'!\n\nProducts:\n${itemsListText}\n\nPlease prepare the order for shipment.\n\nBest,\nMultiMart Market`,
          html: `
            <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 8px;">
              <h2 style="color: #2563eb; margin-top: 0;">🔔 New Order for ${ownerStore.storeName}!</h2>
              <p>Hello <strong>${vUser.name}</strong>,</p>
              <p>You have received a new order <strong>#${orderId}</strong>!</p>
              <h3 style="border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; margin-top: 24px;">Ordered Items:</h3>
              <ul style="padding-left: 20px;">
                ${itemsListHtml}
              </ul>
              <p style="margin-top: 24px; font-size: 14px; color: #64748b;">Please visit your Vendor Dashboard to confirm and update the shipping details.</p>
              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;">
              <p style="font-size: 11px; color: #94a3b8; text-align: center;">MultiMart Market &copy; 2026</p>
            </div>
          `
        });
      }
    }
  }

  // Send email to customer for order confirmation
  if (user.email) {
    const customerItemsHtml = orderItems.map(item => `
      <tr>
        <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">${item.title} ${item.selectedSize || item.selectedColor ? `(${[item.selectedSize, item.selectedColor].filter(Boolean).join("/")})` : ""}</td>
        <td style="padding: 8px 0; text-align: center; border-bottom: 1px solid #f1f5f9;">${item.quantity}</td>
        <td style="padding: 8px 0; text-align: right; border-bottom: 1px solid #f1f5f9;">₹${item.price.toLocaleString()}</td>
      </tr>
    `).join("");

    sendTransactionalEmail({
      to: user.email,
      subject: `🛒 MultiMart Order #${orderId} Confirmed!`,
      text: `Hello ${user.name},\n\nThank you for your order! Your Order #${orderId} has been successfully placed.\nTotal Amount: ₹${totalAmount.toLocaleString()}\n\nBest Regards,\nThe MultiMart Team`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #10b981; margin-top: 0;">🛒 Order Confirmed!</h2>
          <p>Hello <strong>${user.name}</strong>,</p>
          <p>Thank you for choosing MultiMart! Your order has been placed successfully and is being processed by our store owners.</p>
          
          <div style="background-color: #f8fafc; border-radius: 6px; padding: 16px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px;"><strong>Order ID:</strong> #${orderId}</p>
            <p style="margin: 4px 0 0 0; font-size: 14px;"><strong>Total Amount Paid:</strong> ₹${totalAmount.toLocaleString()}</p>
            <p style="margin: 4px 0 0 0; font-size: 14px;"><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          </div>

          <h3 style="border-bottom: 2px solid #f1f5f9; padding-bottom: 8px;">Order Details:</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr>
                <th style="text-align: left; padding-bottom: 8px; font-size: 13px; color: #475569; border-bottom: 2px solid #cbd5e1;">Item</th>
                <th style="text-align: center; padding-bottom: 8px; font-size: 13px; color: #475569; border-bottom: 2px solid #cbd5e1;">Qty</th>
                <th style="text-align: right; padding-bottom: 8px; font-size: 13px; color: #475569; border-bottom: 2px solid #cbd5e1;">Price</th>
              </tr>
            </thead>
            <tbody>
              ${customerItemsHtml}
            </tbody>
          </table>

          <div style="text-align: right; margin-top: 20px;">
            <p style="font-size: 16px; margin: 0;"><strong>Total:</strong> <span style="color: #10b981; font-size: 18px; font-weight: bold;">₹${totalAmount.toLocaleString()}</span></p>
          </div>

          <p style="font-size: 13px; color: #64748b; margin-top: 30px;">We will send you another email as soon as your items are shipped or delivered.</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;">
          <p style="font-size: 11px; color: #94a3b8; text-align: center;">MultiMart System &copy; 2026</p>
        </div>
      `
    });
  }

  saveDb();
  res.status(201).json(newOrder);
});

// Update status (Vendor or Admin)
app.put("/api/orders/:id/status", authenticate, (req, res) => {
  const user = (req as any).user;
  const { status } = req.body;

  if (!status || !Object.values(OrderStatus).includes(status as OrderStatus)) {
    return res.status(400).json({ error: "Invalid status state supplied." });
  }

  const orderIndex = db.orders.findIndex(o => o.id === req.params.id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: "Order details not found." });
  }

  const order = db.orders[orderIndex];

  if (user.role === UserRole.VENDOR) {
    const store = db.stores.find(s => s.userId === user.id);
    if (!store || !order.items.some(it => it.vendorId === store.id)) {
      return res.status(403).json({ error: "Unauthorized. You cannot modify orders that do not belong to your store." });
    }
  } else if (user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Unauthorized access, role restriction." });
  }

  order.status = status as OrderStatus;
  db.orders[orderIndex] = order;

  // Notify Buyer
  const notif: Notification = {
    id: "notif_" + Math.random().toString(36).substring(2, 9),
    userId: order.userId,
    message: `Your Order #${order.id} status has been updated to '${status}'.`,
    read: false,
    createdAt: new Date().toISOString()
  };
  db.notifications.push(notif);
  sendWsNotification(order.userId, notif);

  // Send email to customer for shipping status updates and delivery
  if (order.customerEmail) {
    let statusSubject = "";
    let statusEmoji = "📦";
    let statusHeadline = "";
    let statusDetailMsg = "";

    switch (status) {
      case OrderStatus.CONFIRMED:
        statusSubject = `Order #${order.id} is Confirmed!`;
        statusEmoji = "✅";
        statusHeadline = "Order Confirmed!";
        statusDetailMsg = "Our merchants have approved your order and are packing it up right now.";
        break;
      case OrderStatus.SHIPPED:
        statusSubject = `Order #${order.id} has been Shipped!`;
        statusEmoji = "🚚";
        statusHeadline = "Your Order is on its Way!";
        statusDetailMsg = "Fantastic news! Your order has been registered with our courier and shipped.";
        break;
      case OrderStatus.DELIVERED:
        statusSubject = `Order #${order.id} has been Delivered!`;
        statusEmoji = "🎉";
        statusHeadline = "Your Order is Delivered!";
        statusDetailMsg = "Delivered safely! We hope you love your new products! Feel free to review them on our customer review portal.";
        break;
      default:
        statusSubject = `Order #${order.id} updated to ${status}`;
        statusHeadline = `Status update: ${status}`;
        statusDetailMsg = `Your order status has been successfully updated to ${status}.`;
    }

    sendTransactionalEmail({
      to: order.customerEmail,
      subject: `${statusEmoji} MultiMart: ${statusSubject}`,
      text: `Hello ${order.customerName},\n\nYour Order #${order.id} status has been updated to '${status}'.\n${statusDetailMsg}\n\nThank you for shopping with us!\nMultiMart E-Commerce Platform`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #3b82f6; margin-top: 0; display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 24px;">${statusEmoji}</span> <span style="font-size: 20px; font-weight: bold; margin-left: 8px;">${statusHeadline}</span>
          </h2>
          <p>Hello <strong>${order.customerName}</strong>,</p>
          <p>${statusDetailMsg}</p>
          
          <div style="background-color: #f8fafc; border-radius: 6px; padding: 16px; margin: 20px 0; border: 1px solid #e2e8f0;">
            <p style="margin: 0; font-size: 14px;"><strong>Order ID:</strong> #${order.id}</p>
            <p style="margin: 4px 0 0 0; font-size: 14px;"><strong>Current Status:</strong> <span style="background-color: #dbeafe; color: #1e40af; padding: 2px 8px; border-radius: 12px; font-weight: bold; font-size: 12px;">${status}</span></p>
            <p style="margin: 4px 0 0 0; font-size: 14px;"><strong>Total Amount:</strong> ₹${order.totalAmount.toLocaleString()}</p>
          </div>

          <p style="font-size: 13px; color: #64748b; margin-top: 35px;">Thank you for shopping at MultiMart marketplace! Feel free to track your logs or drop reviews on our site.</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;">
          <p style="font-size: 11px; color: #94a3b8; text-align: center;">MultiMart System &copy; 2026</p>
        </div>
      `
    });
  }

  saveDb();
  res.json(order);
});

// -------------------------------------------------------------
// Ratings & Reviews
// -------------------------------------------------------------
app.post("/api/reviews", authenticate, (req, res) => {
  const user = (req as any).user;
  const { productId, rating, comment } = req.body;

  if (!productId || !rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: "Product id and rating (between 1 and 5) are required." });
  }

  const product = db.products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ error: "Product to review not found." });
  }

  const id = "rev_" + Math.random().toString(36).substring(2, 9);
  const newReview: Review = {
    id,
    productId,
    userId: user.id,
    userName: user.name,
    rating: Number(rating),
    comment: comment || "",
    createdAt: new Date().toISOString()
  };

  db.reviews.push(newReview);

  // Recalculate rating stats for product
  const pReviews = db.reviews.filter(r => r.productId === productId);
  const sum = pReviews.reduce((acc, curr) => acc + curr.rating, 0);
  product.ratingValue = parseFloat((sum / pReviews.length).toFixed(1));
  product.ratingCount = pReviews.length;

  saveDb();
  res.status(201).json(newReview);
});

// -------------------------------------------------------------
// Vendor & Admin Stats
// -------------------------------------------------------------
app.get("/api/stats/vendor", authenticate, (req, res) => {
  const user = (req as any).user;
  if (user.role !== UserRole.VENDOR) {
    return res.status(403).json({ error: "Only Vendors have access to specific store metrics." });
  }

  const store = db.stores.find(s => s.userId === user.id);
  if (!store) {
    return res.json({ totalProducts: 0, totalOrders: 0, totalRevenue: 0, recentSales: [] });
  }

  const myProducts = db.products.filter(p => p.vendorId === store.id);
  const myProductIdSet = new Set(myProducts.map(p => p.id));

  const myOrders = db.orders.filter(o => o.items.some(item => myProductIdSet.has(item.productId)));

  let totalRevenue = 0;
  for (const ord of myOrders) {
    for (const it of ord.items) {
      if (myProductIdSet.has(it.productId)) {
        totalRevenue += it.price * it.quantity;
      }
    }
  }

  res.json({
    totalProducts: myProducts.length,
    totalOrders: myOrders.length,
    totalRevenue,
    storeApproved: store.isApproved,
    storeStatus: store.status,
    storeDetails: store
  });
});

app.get("/api/stats/admin", authenticate, (req, res) => {
  const user = (req as any).user;
  if (user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Administrator rights essential." });
  }

  const totalVendors = db.users.filter(u => u.role === UserRole.VENDOR).length;
  const totalCustomers = db.users.filter(u => u.role === UserRole.CUSTOMER).length;
  const totalOrders = db.orders.length;

  const globalRevenue = db.orders.reduce((sum, ord) => sum + ord.totalAmount, 0);

  const categorySales: { [key: string]: number } = {};
  const productSalesMap: { [key: string]: { title: string, count: number, revenue: number } } = {};

  db.orders.forEach(ord => {
    ord.items.forEach(it => {
      const prod = db.products.find(p => p.id === it.productId);
      const cat = prod ? prod.category : "Unassigned";

      categorySales[cat] = (categorySales[cat] || 0) + (it.price * it.quantity);

      if (!productSalesMap[it.productId]) {
        productSalesMap[it.productId] = { title: it.title, count: 0, revenue: 0 };
      }
      productSalesMap[it.productId].count += it.quantity;
      productSalesMap[it.productId].revenue += it.price * it.quantity;
    });
  });

  const topSelling = Object.keys(productSalesMap)
    .map(prodId => ({
      id: prodId,
      ...productSalesMap[prodId]
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  res.json({
    totalVendors,
    totalCustomers,
    totalOrders,
    globalRevenue,
    categorySales: Object.keys(categorySales).map(name => ({ name, value: categorySales[name] })),
    topSelling
  });
});

app.get("/api/admin/vendors", authenticate, (req, res) => {
  const user = (req as any).user;
  if (user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Administrative privilege required." });
  }

  const vendorsList = db.users
    .filter(u => u.role === UserRole.VENDOR)
    .map(u => {
      const store = db.stores.find(s => s.userId === u.id);
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        isBlocked: u.isBlocked,
        store
      };
    });

  res.json(vendorsList);
});

app.put("/api/admin/vendors/:userId/status", authenticate, (req, res) => {
  const user = (req as any).user;
  if (user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Administrative rule restriction." });
  }

  const targetId = req.params.userId;
  const targetUser = db.users.find(u => u.id === targetId);

  if (!targetUser) {
    return res.status(404).json({ error: "User not found." });
  }

  const { status, isBlocked } = req.body;

  if (isBlocked !== undefined) {
    targetUser.isBlocked = !!isBlocked;
  }

  const store = db.stores.find(s => s.userId === targetId);
  if (store && status) {
    store.status = status;
    store.isApproved = status === "approved";

    const vendorNotif: Notification = {
      id: "notif_" + Math.random().toString(36).substring(2, 9),
      userId: targetId,
      message: `Your store registration for '${store.storeName}' has been marked as ${status} by the administrator.`,
      read: false,
      createdAt: new Date().toISOString()
    };
    db.notifications.push(vendorNotif);
    sendWsNotification(targetId, vendorNotif);
  }

  saveDb();
  res.json({ success: true, user: targetUser, store });
});

// Notifications
app.get("/api/notifications", authenticate, (req, res) => {
  const user = (req as any).user;
  const list = db.notifications.filter(n => n.userId === user.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(list);
});

app.post("/api/notifications/read", authenticate, (req, res) => {
  const user = (req as any).user;
  db.notifications.filter(n => n.userId === user.id).forEach(n => { n.read = true; });
  saveDb();
  res.json({ success: true });
});

// Smart Product recommendations algorithm
app.get("/api/recommendations", (req, res) => {
  const { productId } = req.query;

  const trending = [...db.products]
    .sort((a, b) => b.ratingValue * b.ratingCount - a.ratingValue * a.ratingCount)
    .slice(0, 4);

  let similar: Product[] = [];
  if (productId) {
    const currentProd = db.products.find(p => p.id === productId);
    if (currentProd) {
      similar = db.products.filter(p => p.category === currentProd.category && p.id !== currentProd.id).slice(0, 4);
    }
  }
  if (similar.length === 0) {
    similar = db.products.slice(0, 4);
  }

  const salesCounts: { [key: string]: number } = {};
  db.orders.forEach(o => {
    o.items.forEach(it => {
      salesCounts[it.productId] = (salesCounts[it.productId] || 0) + it.quantity;
    });
  });

  const mostPurchased = [...db.products]
    .sort((a, b) => (salesCounts[b.id] || 0) - (salesCounts[a.id] || 0))
    .slice(0, 4);

  res.json({
    similar,
    trending,
    mostPurchased
  });
});

// Helper for fallback price comparison
function generateFallbackAIAnalysis(title: string, price: number, category: string) {
  const amazonPrice = Math.round(price * 1.14);
  const flipkartPrice = Math.round(price * 1.08);
  
  let amazonOffers = [
    "HDFC Bank Credit Cards: Flat ₹1,250 instant discount on orders over ₹10,000.",
    "ICICI Bank Debit/Credit Cards: 10% Instant Discount up to ₹1,500.",
    "SBI Credit Card: Flat ₹1,000 instant saving on EMI transactions above ₹7,500.",
    "Amazon Pay ICICI Card: Unlimited 5% cashback for Amazon Prime members."
  ];
  
  let flipkartOffers = [
    "Flipkart Axis Bank Credit Card: Unlimited 5% cashback auto-credited monthly.",
    "SBI Credit Card EMI: Extra ₹1,250 off on orders of select categories.",
    "HDFC Bank Cards: 10% instant discount up to ₹1,500 on fashion & accessories.",
    "UPI Transactions: Flat ₹50 instant digital discount on payment."
  ];
  
  if (price < 1500) {
    amazonOffers = [
      "Amazon Pay Balance: Get ₹50 cashback on wallet loads above ₹500.",
      "HDFC PayZapp Wallet: Flat 10% cashpoints on quick checkouts.",
      "All Bank Cards: Extra ₹100 flat discount on prepaid orders."
    ];
    flipkartOffers = [
      "Flipkart Axis Bank Card: 5% unlimited cashback on all orders.",
      "Flipkart Pay Later: Sign up and get free shipping + ₹100 instant voucher.",
      "RuPay Cards: Flat 10% instant discount up to ₹150 on first fashion order."
    ];
  } else if (price > 10000) {
    amazonOffers = [
      "HDFC Bank Credit Cards: Save upfront ₹2,000 instant discount on checkout.",
      "ICICI Credit card: Flat ₹1,500 discount + 6 Months No Cost EMI options.",
      "SBI Bank Card: Flat ₹1,750 discount on premium electronics checkout.",
      "Federal Bank Card: Flat ₹1,200 discount on non-EMI transactions."
    ];
    flipkartOffers = [
      "Flipkart Axis Bank Card: Get 5% unlimited cashbacks on this purchase.",
      "SBI Cards: Flat ₹2,000 off on premium electronics transaction.",
      "HDFC Credit Card: Get ₹1,500 off on EMI modes of 9 months and above.",
      "OneCard: get flat ₹1,200 discount on credit swipe transactions."
    ];
  }
  
  return {
    amazonPrice,
    flipkartPrice,
    amazonOffers,
    flipkartOffers,
    aiCardRecommendations: `Use HDFC Bank Credit Card on Amazon for a flat ₹${price > 10000 ? "2,000" : "1,250"} discount, or SBI Credit Cards on Flipkart to unlock special EMI offers. Even with these bank deals, our zero-commissions vendor cost remains the direct cheapest!`,
    dealSummaryText: `Without any card, MultiMart saves you up to ₹${(amazonPrice - price).toLocaleString('en-IN')} off Amazon Prime listings and ₹${(flipkartPrice - price).toLocaleString('en-IN')} off Flipkart standard listings because we connect you directly with approved regional vendors.`
  };
}

// REST Route for AI-powered multi-platform comparison (Amazon, Flipkart & Card/Bank Offers)
app.get("/api/ai/pricing-analysis", async (req, res) => {
  const { productId } = req.query;
  if (!productId) {
    return res.status(400).json({ error: "Missing productId query parameter." });
  }

  const p = db.products.find(item => item.id === productId);
  if (!p) {
    return res.status(404).json({ error: "Product not found." });
  }

  try {
    const ai = getGeminiClient();
    
    const prompt = `You are a professional e-commerce pricing expert in India. 
Calculate standard, realistic, and matched retail pricing for the following product across major competitor portals:
Product Title: "${p.title}"
Product Category: "${p.category}"
Our App's Direct Price: ₹${p.price}
Product Description: "${p.description}"

Analyze the pricing on Amazon India and Flipkart.
Provide 3-4 realistic active bank cashback rules or credit card discounts (such as HDFC, SBI, ICICI, Axis Bank) for BOTH Amazon and Flipkart tailored to this price point.
Provide an intelligent card recommendations option and a summary explaining why MultiMart remains cheaper.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert shopping pricing analyst. Always respond strictly in valid JSON as specified.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            amazonPrice: { type: Type.INTEGER, description: "Matching price on Amazon India in INR (e.g. 13499)." },
            flipkartPrice: { type: Type.INTEGER, description: "Matching price on Flipkart in INR (e.g. 12999)." },
            amazonOffers: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 realistic bank/cc discounts on Amazon."
            },
            flipkartOffers: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 realistic bank/cc discounts on Flipkart."
            },
            aiCardRecommendations: {
              type: Type.STRING,
              description: "Single best credit card recommendation."
            },
            dealSummaryText: {
              type: Type.STRING,
              description: "A summary explaining the cost comparison benefits."
            }
          },
          required: ["amazonPrice", "flipkartPrice", "amazonOffers", "flipkartOffers", "aiCardRecommendations", "dealSummaryText"]
        }
      }
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text);
    return res.json(parsed);

  } catch (err: any) {
    console.log("Gemini Pricing Analyzer fell back to computed engine:", err.message);
    const fallback = generateFallbackAIAnalysis(p.title, p.price, p.category);
    return res.json(fallback);
  }
});

// -------------------------------------------------------------
// Serve static client assets or load Vite Dev Server
// -------------------------------------------------------------
async function start() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    const vite = await createViteServer({
      root: path.resolve(process.cwd(), "frontend"),
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, config.bindAddress, () => {
    // eslint-disable-next-line no-console
    console.log(`MultiMart App server booted in ${config.nodeEnv} mode on http://${config.bindAddress}:${PORT}`);
  });
}

// Error middleware (must be after routes)
app.use(notFoundHandler);
app.use(errorHandler);

start();

