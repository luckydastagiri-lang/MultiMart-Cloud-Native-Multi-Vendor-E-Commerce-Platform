import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { 
  User, 
  UserRole, 
  VendorStore, 
  Product, 
  Category, 
  Cart, 
  Order, 
  OrderStatus, 
  Review, 
  Notification 
} from "../../frontend/src/types.js";

// Load dotenv
dotenv.config();

const DATA_FILE = path.join(process.cwd(), "backend", "data.json");
const ROOT_DATA_FILE = path.join(process.cwd(), "data.json");

// Default seeding data
export const initialData = {
  users: [
    { id: "u_admin", name: "System Administrator", email: "admin@multimart.com", password: "admin123", role: UserRole.ADMIN, isBlocked: false },
    { id: "u_tech", name: "Alex (Tech Galaxy)", email: "tech@multimart.com", password: "vendor123", role: UserRole.VENDOR, isBlocked: false, storeId: "store_tech" },
    { id: "u_style", name: "Sarah (Style Studio)", email: "style@multimart.com", password: "vendor123", role: UserRole.VENDOR, isBlocked: false, storeId: "store_style" },
    { id: "u_customer1", name: "Customer", email: "customer1@gmail.com", password: "customer123", role: UserRole.CUSTOMER, isBlocked: false },
    { id: "u_customer2", name: "Jane Smith", email: "customer2@gmail.com", password: "customer123", role: UserRole.CUSTOMER, isBlocked: false }
  ],
  stores: [
    { id: "store_tech", userId: "u_tech", storeName: "Tech Galaxy Store", storeDescription: "Your ultimate hub for premium consumer electronics, mechanical keyboards, and audio gadgets.", isApproved: true, status: "approved", createdAt: "2026-05-20T10:00:00Z" },
    { id: "store_style", userId: "u_style", storeName: "Style Studio Store", storeDescription: "Curated premium fashion, leather backpacks, and high-quality utility garments.", isApproved: true, status: "approved", createdAt: "2026-05-21T12:00:00Z" }
  ],
  categories: [
    { id: "cat_electronics", name: "Electronics", description: "Smart wearables, audio gears, and technical accessories." },
    { id: "cat_fashion", name: "Fashion & Apparel", description: "Backpacks, clothing, and stylish everyday essentials." },
    { id: "cat_books", name: "Books & Stationery", description: "Journals, fountain pens, and writing aesthetics." },
    { id: "cat_home", name: "Home & Kitchen", description: "Aesthetic mugs, brewing apparatus, and lighting." },
    { id: "cat_sports", name: "Sports & Outdoors", description: "Water bottles, fitness wear, and trail accessories." },
    { id: "cat_grocery", name: "Grocery", description: "Aesthetic organic beans, premium spices, and specialized teas." }
  ],
  products: [
    {
      id: "prod_headphones",
      vendorId: "store_tech",
      storeName: "Tech Galaxy Store",
      title: "Noise-Cancelling Wireless Headphones",
      description: "Experience absolute acoustic isolation. Equipped with hybrid active noise-cancelling technology, 40 hours long battery runtime, hi-res sound, and memory-foam ear cushions.",
      price: 10499,
      stock: 45,
      category: "Electronics",
      imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.8,
      ratingCount: 15,
      images: [
        "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&auto=format&fit=crop&q=80"
      ],
      sizes: ["S (Compact Fitted)", "M (Standard)", "L (Pro Over-Ear)"],
      variants: [
        { id: "v_hp_1", productId: "prod_headphones", size: "128 GB", color: "Carbon Black", stock: 15, price: 10499 },
        { id: "v_hp_2", productId: "prod_headphones", size: "256 GB", color: "Carbon Black", stock: 12, price: 11499 },
        { id: "v_hp_3", productId: "prod_headphones", size: "512 GB", color: "Carbon Black", stock: 5, price: 12999 },
        { id: "v_hp_4", productId: "prod_headphones", size: "128 GB", color: "Frost White", stock: 8, price: 10499 },
        { id: "v_hp_5", productId: "prod_headphones", size: "256 GB", color: "Frost White", stock: 5, price: 11499 }
      ]
    },
    {
      id: "prod_keyboard",
      vendorId: "store_tech",
      storeName: "Tech Galaxy Store",
      title: "Ergonomic Mechanical Keyboard",
      description: "Tactile mechanical key switches, premium CNC aluminum base chassis, customizable RGB LEDs, and solid high-durability double-shot PBT keycaps.",
      price: 3499,
      stock: 12,
      category: "Electronics",
      imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.5,
      ratingCount: 8,
      variants: [
        { id: "v_kb_1", productId: "prod_keyboard", size: "Standard", color: "Carbon Gray", stock: 6, price: 3499 },
        { id: "v_kb_2", productId: "prod_keyboard", size: "Standard", color: "Arctic Blue", stock: 4, price: 3499 },
        { id: "v_kb_3", productId: "prod_keyboard", size: "Standard", color: "Retro Beige", stock: 2, price: 3699 }
      ]
    },
    {
      id: "prod_watch",
      vendorId: "store_tech",
      storeName: "Tech Galaxy Store",
      title: "Amoled Smart Fitness Watch",
      description: "Monitor sleep metrics, oxygen levels, real-time stress rates, 15+ sport profiles, 1.4-inch high-resolution custom AMOLED screen, and water resistance up to 50 meters.",
      price: 2499,
      stock: 30,
      category: "Electronics",
      imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.2,
      ratingCount: 5,
      variants: [
        { id: "v_wt_1", productId: "prod_watch", size: "64 GB", color: "Space Gray", stock: 15, price: 2499 },
        { id: "v_wt_2", productId: "prod_watch", size: "128 GB", color: "Space Gray", stock: 10, price: 2899 },
        { id: "v_wt_3", productId: "prod_watch", size: "64 GB", color: "Champagne Gold", stock: 5, price: 2499 }
      ]
    },
    {
      id: "prod_backpack",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Waterproof Minimalist Backpack",
      description: "Premium full-grain leather outer shell with heavy-duty weatherproofing, containing padded 16-inch notebook sub-sleeves, metal buckles, and quick-travel passport pockets.",
      price: 1999,
      stock: 25,
      category: "Fashion & Apparel",
      imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.7,
      ratingCount: 22
    },
    {
      id: "prod_hoodie",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Premium Heavyweight Cotton Hoodie",
      description: "Constructed from 450gsm double-brushed organic cotton, providing structured shoulders, clean flatlock-stitched seams, and a cozy oversized fit.",
      price: 1499,
      stock: 50,
      category: "Fashion & Apparel",
      imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.4,
      ratingCount: 14,
      images: [
        "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&auto=format&fit=crop&q=80"
      ],
      sizes: ["S", "M", "L", "XL", "XXL"],
      variants: [
        { id: "v_hd_1", productId: "prod_hoodie", size: "XS", color: "Carbon Black", stock: 10, price: 1499 },
        { id: "v_hd_2", productId: "prod_hoodie", size: "S", color: "Carbon Black", stock: 12, price: 1499 },
        { id: "v_hd_3", productId: "prod_hoodie", size: "M", color: "Carbon Black", stock: 20, price: 1499 },
        { id: "v_hd_4", productId: "prod_hoodie", size: "L", color: "Carbon Black", stock: 15, price: 1499 },
        { id: "v_hd_5", productId: "prod_hoodie", size: "XL", color: "Carbon Black", stock: 10, price: 1499 },
        { id: "v_hd_6", productId: "prod_hoodie", size: "XXL", color: "Carbon Black", stock: 5, price: 1599 },
        { id: "v_hd_7", productId: "prod_hoodie", size: "M", color: "Heather Grey", stock: 15, price: 1499 },
        { id: "v_hd_8", productId: "prod_hoodie", size: "L", color: "Heather Grey", stock: 12, price: 1499 },
        { id: "v_hd_9", productId: "prod_hoodie", size: "XL", color: "Heather Grey", stock: 8, price: 1499 }
      ]
    },
    {
      id: "prod_journal",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Hardcover Classic Leather Journal",
      description: "Beautiful tan leather bindings, 240 heavyweight unruled pages made sustainably from chemical-free bamboo pulp, perfect for sketching and calligraphy.",
      price: 399,
      stock: 120,
      category: "Books & Stationery",
      imageUrl: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.9,
      ratingCount: 19
    },
    {
      id: "prod_bottle",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Double-Walled Steel Flask",
      description: "Keeps drinks frosty for 24 hours or steaming hot for 12 hours. Premium kitchen-grade stainless steel inside with sweatproof powder grip finish.",
      price: 699,
      stock: 80,
      category: "Sports & Outdoors",
      imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.3,
      ratingCount: 9
    },
    {
      id: "prod_frenchpress",
      vendorId: "store_tech",
      storeName: "Tech Galaxy Store",
      title: "French Press Borosilicate Brewer",
      description: "Made of heavy thermal borosilicate glass and dynamic double-mesh filtration. Brews full-bodied aromatic coffee or loose leaf tea easily.",
      price: 799,
      stock: 40,
      category: "Home & Kitchen",
      imageUrl: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.6,
      ratingCount: 11
    },
    {
      id: "prod_dress_summer",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Floral Summer Midi Dress",
      description: "A breezy summer dress crafted from breathable linen-blend weave, featuring a delicate vintage floral print, tiered hemline, and adjustable strap shoulders.",
      price: 999,
      stock: 35,
      category: "Fashion & Apparel",
      imageUrl: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.6,
      ratingCount: 18,
      variants: [
        { id: "v_ds_1", productId: "prod_dress_summer", size: "XS", color: "Marigold Yellow", stock: 5, price: 999 },
        { id: "v_ds_2", productId: "prod_dress_summer", size: "S", color: "Marigold Yellow", stock: 8, price: 999 },
        { id: "v_ds_3", productId: "prod_dress_summer", size: "M", color: "Marigold Yellow", stock: 12, price: 999 },
        { id: "v_ds_4", productId: "prod_dress_summer", size: "L", color: "Marigold Yellow", stock: 10, price: 999 },
        { id: "v_ds_5", productId: "prod_dress_summer", size: "XL", color: "Marigold Yellow", stock: 5, price: 1099 },
        { id: "v_ds_6", productId: "prod_dress_summer", size: "S", color: "Powder Blue", stock: 3, price: 999 },
        { id: "v_ds_7", productId: "prod_dress_summer", size: "M", color: "Powder Blue", stock: 10, price: 999 },
        { id: "v_ds_8", productId: "prod_dress_summer", size: "L", color: "Powder Blue", stock: 8, price: 999 }
      ]
    },
    {
      id: "prod_shoes_sneakers",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Classic Leather Urban Sneakers",
      description: "Timeless style meets modern everyday cushioning. Supple full-grain leather construction with custom contoured insoles and sustainable natural gum rubber outsoles.",
      price: 1799,
      stock: 20,
      category: "Fashion & Apparel",
      imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.8,
      ratingCount: 32,
      variants: [
        { id: "v_sn_1", productId: "prod_shoes_sneakers", size: "6", color: "Winter White", stock: 3, price: 1799 },
        { id: "v_sn_2", productId: "prod_shoes_sneakers", size: "7", color: "Winter White", stock: 5, price: 1799 },
        { id: "v_sn_3", productId: "prod_shoes_sneakers", size: "8", color: "Winter White", stock: 10, price: 1799 },
        { id: "v_sn_4", productId: "prod_shoes_sneakers", size: "9", color: "Winter White", stock: 8, price: 1799 },
        { id: "v_sn_5", productId: "prod_shoes_sneakers", size: "10", color: "Winter White", stock: 5, price: 1799 },
        { id: "v_sn_6", productId: "prod_shoes_sneakers", size: "11", color: "Winter White", stock: 2, price: 1899 },
        { id: "v_sn_7", productId: "prod_shoes_sneakers", size: "8", color: "Core Black", stock: 5, price: 1799 },
        { id: "v_sn_8", productId: "prod_shoes_sneakers", size: "9", color: "Core Black", stock: 10, price: 1799 },
        { id: "v_sn_9", productId: "prod_shoes_sneakers", size: "10", color: "Core Black", stock: 5, price: 1799 }
      ]
    },
    {
      id: "prod_slippers_cozy",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Memory Foam Indoor Slippers",
      description: "Plush shearling-lined slides featuring triple-density memory foam padding. Breathable waffle knit uppers provide cozy, quiet steps all day long.",
      price: 349,
      stock: 65,
      category: "Fashion & Apparel",
      imageUrl: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.5,
      ratingCount: 14
    },
    {
      id: "prod_dress_evening",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Elegant Pure Silk Evening Gown",
      description: "Luxurious pure mulberry silk gown in emerald hue, flowing profile with cowl neckline, thigh slit, and fine adjustable criss-cross back laces.",
      price: 2499,
      stock: 15,
      category: "Fashion & Apparel",
      imageUrl: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.9,
      ratingCount: 7
    },
    {
      id: "prod_slippers_slides",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Cushioned Waterproof Slide Slippers",
      description: "Super light EVA contour-molded slides. Completely waterproof, rapid drying, and featuring an anti-slip textured grip base. Great for pool, deck or shower.",
      price: 299,
      stock: 110,
      category: "Fashion & Apparel",
      imageUrl: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.3,
      ratingCount: 25
    },
    {
      id: "prod_shoes_running",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Pro-Lite Athletic Running Shoes",
      description: "Engineered mesh uppers for active heat dissipation, fortified carbon-fiber plate midsole, and shock absorption foam engineered for marathon sprints.",
      price: 1999,
      stock: 28,
      category: "Fashion & Apparel",
      imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.7,
      ratingCount: 41
    },
    {
      id: "prod_usb_mic",
      vendorId: "store_tech",
      storeName: "Tech Galaxy Store",
      title: "Studio-Grade USB Microphone",
      description: "Professional cardioid condenser microphone with custom pop filter, zero-latency headphone output monitoring, mute switch, and stable desktop boom arm mounting.",
      price: 4999,
      stock: 20,
      category: "Electronics",
      imageUrl: "https://images.unsplash.com/photo-1590608897129-79da98d15969?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.7,
      ratingCount: 16
    },
    {
      id: "prod_fountain_pen",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Chased Brass Fountain Pen",
      description: "Crafted from heavy solid unfinished brass, featuring an ultra-smooth fine gold-plated nib, converter filling mechanism, and aged leather gift sleeve.",
      price: 1299,
      stock: 35,
      category: "Books & Stationery",
      imageUrl: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.8,
      ratingCount: 12
    },
    {
      id: "prod_desk_lamp",
      vendorId: "store_tech",
      storeName: "Tech Galaxy Store",
      title: "Minimalist Wooden Desk Lamp",
      description: "Dimmable warm glow LED with a solid matte-finish oak timber base and a charcoal fabric-wrapped power cable. Sleek control-knob touch adjustments.",
      price: 1899,
      stock: 15,
      category: "Home & Kitchen",
      imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.6,
      ratingCount: 14
    },
    {
      id: "prod_yoga_mat",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Eco-Friendly Cork Yoga Mat",
      description: "6mm non-toxic natural cork and textured tree rubber backing. Extreme non-slip wet grip, lightweight and complete with durable cotton carrying strap.",
      price: 1599,
      stock: 20,
      category: "Sports & Outdoors",
      imageUrl: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.5,
      ratingCount: 8
    },
    {
      id: "prod_ceramic_mug",
      vendorId: "store_tech",
      storeName: "Tech Galaxy Store",
      title: "Artisanal Speckled Ceramic Mug",
      description: "Hand-crafted sand clay stoneware with a semi-matte raw speckled glaze. Generous 400ml capacity, perfect for slow mornings and specialty pour-overs.",
      price: 599,
      stock: 45,
      category: "Home & Kitchen",
      imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.9,
      ratingCount: 20
    },
    {
      id: "prod_wool_scarf",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Pure Merino Wool Scarf",
      description: "Spun from 100% fine Tasmanian Merino wool, providing classic ribbed stitch, superior lightweight temperature regulation, and elegant fringe edges.",
      price: 1199,
      stock: 22,
      category: "Fashion & Apparel",
      imageUrl: "https://images.unsplash.com/photo-1520635360276-79f3dbd809f6?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.7,
      ratingCount: 11
    },
    {
      id: "prod_tea_leaves",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Assam Orthodox Loose Black Tea",
      description: "Traditional single-origin whole leaf black tea straight from Assam hills. Boasts a robust, rich, malty flavor and superb amber infusion.",
      price: 349,
      stock: 120,
      category: "Grocery",
      imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.8,
      ratingCount: 24,
      variants: [
        { id: "v_tea_1", productId: "prod_tea_leaves", size: "250 g", color: "Original Blend", stock: 50, price: 349 },
        { id: "v_tea_2", productId: "prod_tea_leaves", size: "500 g", color: "Original Blend", stock: 40, price: 599 },
        { id: "v_tea_3", productId: "prod_tea_leaves", size: "1 kg", color: "Original Blend", stock: 20, price: 1099 },
        { id: "v_tea_4", productId: "prod_tea_leaves", size: "2 kg", color: "Original Blend", stock: 10, price: 1999 }
      ]
    },
    {
      id: "prod_projector_4k",
      vendorId: "store_tech",
      storeName: "Tech Galaxy Store",
      title: "Ultra-Portable 4K Mini Projector",
      description: "Incredible pocket-sized projection with crystal clear 4K decode, built-in cinema speakers, instant auto-keystone correction, and seamless dual-band Wi-Fi streaming.",
      price: 14999,
      stock: 24,
      category: "Electronics",
      imageUrl: "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.9,
      ratingCount: 17
    },
    {
      id: "prod_anc_earbuds",
      vendorId: "store_tech",
      storeName: "Tech Galaxy Store",
      title: "Active Noise-Cancelling Earbuds",
      description: "True wireless ergonomics featuring 32dB hybrid active noise cancellation, custom graphene dynamic drivers, beamforming voice microphones, and an elegant charging pod.",
      price: 2999,
      stock: 40,
      category: "Electronics",
      imageUrl: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.6,
      ratingCount: 14
    },
    {
      id: "prod_trench_coat",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Classic Canvas Trench Coat",
      description: "Elegant double-breasted outer drape meticulously structured with heavy-duty rainproof cotton canvas, premium faux tortoiseshell buttons, and adjustable cuff straps.",
      price: 3499,
      stock: 15,
      category: "Fashion & Apparel",
      imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.8,
      ratingCount: 9
    },
    {
      id: "prod_polarized_glasses",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Polarized Acetate Sunglasses",
      description: "Timeless retro frames crafted from luxurious biodegradable bio-acetate, featuring Category 3 scratch-resistant polarized dark lenses for full UV400 shield.",
      price: 1199,
      stock: 35,
      category: "Fashion & Apparel",
      imageUrl: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.5,
      ratingCount: 21
    },
    {
      id: "prod_linen_sketchbook",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Softbound Linen Sketchbook",
      description: "Encased in a raw natural linen soft hardcover. Rich lay-flat spine with 160 pages of heavyweight 120gsm dotted archival paper, optimized for drawings, ink, and journaling.",
      price: 499,
      stock: 75,
      category: "Books & Stationery",
      imageUrl: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.7,
      ratingCount: 18
    },
    {
      id: "prod_concrete_holder",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Minimalist Concrete Pen Holder",
      description: "Exquisitely cast from architectural-grade terrazzo stone concrete. Heavyweight geometric desk organizer designed to cradle and display your finest writing instruments.",
      price: 599,
      stock: 30,
      category: "Books & Stationery",
      imageUrl: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.4,
      ratingCount: 8
    },
    {
      id: "prod_electric_kettle",
      vendorId: "store_tech",
      storeName: "Tech Galaxy Store",
      title: "Gooseneck Electric Water Kettle",
      description: "Master the art of pour-over extraction. Boasts 1-degree real-time temperature selection, rapid brew element, high-angled precise gooseneck spout, and a sleek matte finish.",
      price: 2899,
      stock: 18,
      category: "Home & Kitchen",
      imageUrl: "https://images.unsplash.com/photo-1595122245595-2aa2b879f743?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.8,
      ratingCount: 12
    },
    {
      id: "prod_stone_humidifier",
      vendorId: "store_tech",
      storeName: "Tech Galaxy Store",
      title: "Handcrafted Porcelain Stone Humidifier",
      description: "Encased in genuine sculpted ceramic porcelain. Leverages ultrasonic cold mist output to hydrate and balance indoor environments with absolute whisper-quiet performance.",
      price: 1999,
      stock: 25,
      category: "Home & Kitchen",
      imageUrl: "https://images.unsplash.com/photo-1602928321679-560bb453f190?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.6,
      ratingCount: 14
    },
    {
      id: "prod_trail_backpack",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Heavy-Duty Ripstop Trail Backpack",
      description: "A high-capacity 45-liter hydration-ready technical rucksack made from tear-resistant ballistic ripstop nylon. Equipped with orthopedic compression straps and a hideaway waterproof hood.",
      price: 2999,
      stock: 16,
      category: "Sports & Outdoors",
      imageUrl: "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.9,
      ratingCount: 11
    },
    {
      id: "prod_digital_rope",
      vendorId: "store_style",
      storeName: "Style Studio Store",
      title: "Smart Digital Skipping Rope",
      description: "Track your drills effortlessly. Syncs via Bluetooth to monitor jumps, interval timing, and energy burned, featuring comfortable nonslip sweatproof grip bases.",
      price: 899,
      stock: 50,
      category: "Sports & Outdoors",
      imageUrl: "https://images.unsplash.com/photo-1434596994579-583cf82d2aa9?w=600&auto=format&fit=crop&q=80",
      ratingValue: 4.3,
      ratingCount: 26
    }
  ],
  carts: [
    {
      userId: "u_customer1",
      items: [
        { productId: "prod_headphones", title: "Noise-Cancelling Wireless Headphones", price: 10499, imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80", quantity: 1, vendorId: "store_tech" }
      ]
    }
  ],
  wishlists: [
    {
      userId: "u_customer1",
      productIds: ["prod_keyboard", "prod_journal"]
    }
  ],
  orders: [
    {
      id: "ord_101",
      userId: "u_customer1",
      customerName: "Customer",
      customerEmail: "customer1@gmail.com",
      totalAmount: 13998,
      status: OrderStatus.CONFIRMED,
      createdAt: "2026-05-27T08:30:14Z",
      items: [
        { productId: "prod_keyboard", title: "Ergonomic Mechanical Keyboard", price: 3499, quantity: 1, vendorId: "store_tech" },
        { productId: "prod_headphones", title: "Noise-Cancelling Wireless Headphones", price: 10499, quantity: 1, vendorId: "store_tech" }
      ]
    },
    {
      id: "ord_102",
      userId: "u_customer2",
      customerName: "Jane Smith",
      customerEmail: "customer2@gmail.com",
      totalAmount: 1499,
      status: OrderStatus.DELIVERED,
      createdAt: "2026-05-25T14:15:22Z",
      items: [
        { productId: "prod_hoodie", title: "Premium Heavyweight Cotton Hoodie", price: 1499, quantity: 1, vendorId: "store_style" }
      ]
    }
  ],
  reviews: [
    { id: "rev_1", productId: "prod_headphones", userId: "u_customer1", userName: "Customer", rating: 5, comment: "Pure sonic bliss! The ANC cuts out all ambient fan noises in my workspace. Solidly built and the ear pads are super soft.", createdAt: "2026-05-27T09:00:00Z" },
    { id: "rev_2", productId: "prod_keyboard", userId: "u_customer1", userName: "Customer", rating: 4, comment: "Keyboards tactile response is great, solid frame.", createdAt: "2026-05-27T09:05:00Z" },
    { id: "rev_3", productId: "prod_backpack", userId: "u_customer2", userName: "Jane Smith", rating: 5, comment: "Looks incredibly professional! Easily fits my 16 inch Macbook Pro, and the leather feels luxurious.", createdAt: "2026-05-26T11:20:00Z" }
  ],
  notifications: [
    { id: "notif_1", userId: "u_tech", message: "New order #ord_101 received for Ergonomic Mechanical Keyboard!", read: false, createdAt: "2026-05-27T08:30:14Z" },
    { id: "notif_2", userId: "u_style", message: "Your shop 'Style Studio Store' has been approved by the Administrator.", read: true, createdAt: "2026-05-22T09:00:00Z" }
  ]
};

// -----------------------------------------------------------------------------
// MongoDB Schemas / Mongoose Models for production/deployment use cases
// -----------------------------------------------------------------------------

const UserSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  mobile: { type: String },
  role: { type: String, enum: Object.values(UserRole), required: true },
  isBlocked: { type: Boolean, default: false },
  storeId: { type: String }
}, { strict: false });

const StoreSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  storeName: { type: String, required: true },
  storeDescription: { type: String },
  isApproved: { type: Boolean, default: false },
  status: { type: String, default: "pending" },
  createdAt: { type: String, default: () => new Date().toISOString() }
}, { strict: false });

const CategorySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String }
}, { strict: false });

const ProductSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  vendorId: { type: String, required: true },
  storeName: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  stock: { type: Number, default: 0 },
  category: { type: String, required: true },
  subcategory: { type: String },
  imageUrl: { type: String },
  ratingValue: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  images: [{ type: String }],
  sizes: [{ type: String }]
}, { strict: false });

const CartSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  items: [{
    productId: String,
    title: String,
    price: Number,
    imageUrl: String,
    quantity: Number,
    vendorId: String
  }]
}, { strict: false });

const WishlistSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  productIds: [{ type: String }]
}, { strict: false });

const OrderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  totalAmount: { type: Number, required: true },
  status: { type: String, enum: Object.values(OrderStatus), required: true },
  createdAt: { type: String, default: () => new Date().toISOString() },
  items: [{
    productId: String,
    title: String,
    price: Number,
    quantity: Number,
    vendorId: String
  }]
}, { strict: false });

const ReviewSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  productId: { type: String, required: true },
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String },
  createdAt: { type: String, default: () => new Date().toISOString() }
}, { strict: false });

const NotificationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  createdAt: { type: String, default: () => new Date().toISOString() }
}, { strict: false });

// Register models
export const UserModel = mongoose.models.User || mongoose.model("User", UserSchema);
export const StoreModel = mongoose.models.Store || mongoose.model("Store", StoreSchema);
export const CategoryModel = mongoose.models.Category || mongoose.model("Category", CategorySchema);
export const ProductModel = mongoose.models.Product || mongoose.model("Product", ProductSchema);
export const CartModel = mongoose.models.Cart || mongoose.model("Cart", CartSchema);
export const WishlistModel = mongoose.models.Wishlist || mongoose.model("Wishlist", WishlistSchema);
export const OrderModel = mongoose.models.Order || mongoose.model("Order", OrderSchema);
export const ReviewModel = mongoose.models.Review || mongoose.model("Review", ReviewSchema);
export const NotificationModel = mongoose.models.Notification || mongoose.model("Notification", NotificationSchema);

// In-Memory Database State Cache
export const db = {
  users: [] as User[],
  stores: [] as VendorStore[],
  categories: [] as Category[],
  products: [] as Product[],
  carts: [] as Cart[],
  wishlists: [] as any[],
  orders: [] as Order[],
  reviews: [] as Review[],
  notifications: [] as Notification[]
};

// Track DB state connection
export let isMongoConnected = false;

// Connect to MongoDB
export async function connectDB(): Promise<boolean> {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.log("No MONGO_URI specified in environment variables. Falling back safely to local data.json persistence.");
    isMongoConnected = false;
    return false;
  }

  try {
    // Avoid double connections
    if (mongoose.connection.readyState === 1) {
      isMongoConnected = true;
      return true;
    }

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    
    isMongoConnected = true;
    console.log("SUCCESSFULLY connected to real MongoDB database!");
    return true;
  } catch (err: any) {
    console.error("Failed to connect to real MongoDB. Falling back to local state.", err.message);
    isMongoConnected = false;
    return false;
  }
}

// Ensure the directory for data.json exists
function ensureDirExists() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Seed helper for MongoDB
async function seedMongoDB() {
  try {
    const userCount = await (UserModel as any).countDocuments();
    if (userCount === 0) {
      console.log("Seeding initial data into newly connected MongoDB...");
      await (UserModel as any).insertMany(initialData.users as any[]);
      await (StoreModel as any).insertMany(initialData.stores as any[]);
      await (CategoryModel as any).insertMany(initialData.categories as any[]);
      await (ProductModel as any).insertMany(initialData.products as any[]);
      await (CartModel as any).insertMany(initialData.carts as any[]);
      await (WishlistModel as any).insertMany(initialData.wishlists as any[]);
      await (OrderModel as any).insertMany(initialData.orders as any[]);
      await (ReviewModel as any).insertMany(initialData.reviews as any[]);
      await (NotificationModel as any).insertMany(initialData.notifications as any[]);
      console.log("Database seeded successfully!");
    }
  } catch (err) {
    console.error("Error seeding MongoDB:", err);
  }
}

// Load entire database state
export async function loadDb() {
  await connectDB();

  if (isMongoConnected) {
    try {
      await seedMongoDB();
      
      // Fetch everything into memory cache
      db.users = await (UserModel as any).find().lean() as any[];
      db.stores = await (StoreModel as any).find().lean() as any[];
      db.categories = await (CategoryModel as any).find().lean() as any[];
      db.products = await (ProductModel as any).find().lean() as any[];
      db.carts = await (CartModel as any).find().lean() as any[];
      db.wishlists = await (WishlistModel as any).find().lean() as any[];
      db.orders = await (OrderModel as any).find().lean() as any[];
      db.reviews = await (ReviewModel as any).find().lean() as any[];
      db.notifications = await (NotificationModel as any).find().lean() as any[];
      
      console.log("Loaded complete database state successfully from real MongoDB.");
    } catch (err) {
      console.error("Failed to load state from live MongoDB. Relying on cached memory.", err);
    }
  } else {
    // Local JSON database persistence
    ensureDirExists();
    
    // Check if data.json was in the root previously and migrate it
    if (!fs.existsSync(DATA_FILE) && fs.existsSync(ROOT_DATA_FILE)) {
      try {
        const contents = fs.readFileSync(ROOT_DATA_FILE, "utf-8");
        fs.writeFileSync(DATA_FILE, contents, "utf-8");
        console.log("Successfully migrated database from root data.json to server/data.json.");
      } catch (e) {
        console.error("Migration offset error:", e);
      }
    }

    try {
      if (fs.existsSync(DATA_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
        db.users = (parsed.users || [...initialData.users]) as any[];
        db.stores = (parsed.stores || [...initialData.stores]) as any[];
        db.categories = (parsed.categories || [...initialData.categories]) as any[];
        db.products = (parsed.products || [...initialData.products]) as any[];
        db.carts = (parsed.carts || [...initialData.carts]) as any[];
        db.wishlists = (parsed.wishlists || [...initialData.wishlists]) as any[];
        db.orders = (parsed.orders || [...initialData.orders]) as any[];
        db.reviews = (parsed.reviews || [...initialData.reviews]) as any[];
        db.notifications = (parsed.notifications || [...initialData.notifications]) as any[];
      } else {
        // Build initial local file
        db.users = [...initialData.users] as any[];
        db.stores = [...initialData.stores] as any[];
        db.categories = [...initialData.categories] as any[];
        db.products = [...initialData.products] as any[];
        db.carts = [...initialData.carts] as any[];
        db.wishlists = [...initialData.wishlists] as any[];
        db.orders = [...initialData.orders] as any[];
        db.reviews = [...initialData.reviews] as any[];
        db.notifications = [...initialData.notifications] as any[];
        await saveDb();
      }
      console.log("Loaded local state successfully from server/data.json.");
    } catch (err) {
      console.error("Failed to parse local metadata database. Reverting to initial memory arrays.", err);
      // Fallback
      db.users = [...initialData.users] as any[];
      db.stores = [...initialData.stores] as any[];
      db.categories = [...initialData.categories] as any[];
      db.products = [...initialData.products] as any[];
      db.carts = [...initialData.carts] as any[];
      db.wishlists = [...initialData.wishlists] as any[];
      db.orders = [...initialData.orders] as any[];
      db.reviews = [...initialData.reviews] as any[];
      db.notifications = [...initialData.notifications] as any[];
    }
  }
}


// Save/Sync entire database state
export async function saveDb() {
  if (isMongoConnected) {
    try {
      // Upsert everything securely to MongoDB with surgical deletion and creation sync.
      
      // Helper function to sync a collection
      const syncCollection = async (model: mongoose.Model<any>, array: any[]) => {
        const ids = array.map(item => item.id || item.userId); // Wishlist/Cart use userId as primary
        const idKey = model.modelName === "Cart" || model.modelName === "Wishlist" ? "userId" : "id";
        
        // 1. Delete documents removed from in-memory array
        await model.deleteMany({ [idKey]: { $nin: ids } });
        
        // 2. Upsert each current item
        const bulkOps = array.map(item => ({
          updateOne: {
            filter: { [idKey]: item[idKey] },
            update: { $set: item },
            upsert: true
          }
        }));
        
        if (bulkOps.length > 0) {
          await model.bulkWrite(bulkOps);
        }
      };

      await syncCollection(UserModel, db.users);
      await syncCollection(StoreModel, db.stores);
      await syncCollection(CategoryModel, db.categories);
      await syncCollection(ProductModel, db.products);
      await syncCollection(CartModel, db.carts);
      await syncCollection(WishlistModel, db.wishlists);
      await syncCollection(OrderModel, db.orders);
      await syncCollection(ReviewModel, db.reviews);
      await syncCollection(NotificationModel, db.notifications);

      console.log("Saved & Synthesized cache state to live MongoDB.");
    } catch (err: any) {
      console.error("Failed to synchronize state with live MongoDB.", err.message);
    }
  } else {
    // Save to local file system
    try {
      ensureDirExists();
      fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
      // Double mirrored save for standard root backup
      fs.writeFileSync(ROOT_DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
    } catch (err) {
      console.error("Local database save failure:", err);
    }
  }
}
