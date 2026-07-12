import React, { useState, useEffect, useRef } from "react";
import { User, Product, Category, Cart, Order, Review, UserRole, OrderStatus } from "../types";
import { 
  Search, SlidersHorizontal, ShoppingCart, Heart, RefreshCw, Star, 
  MapPin, Check, Plus, Minus, Trash2, Calendar, FileText, ArrowRight,
  Sparkles, CheckCircle2, ChevronRight, Store, RotateCcw, CreditCard, Percent
} from "lucide-react";
import { PromotionalBanners } from "./PromotionalBanners";
import { LinkScanner } from "./LinkScanner";

// Imported Refactored Separate Code Components
import { CartSidebar } from "./CustomerPortal/CartSidebar";
import { SmartRecommendations } from "./CustomerPortal/SmartRecommendations";
import { SellerRegistration } from "./CustomerPortal/SellerRegistration";
import { ProductDetailsModal } from "./CustomerPortal/ProductDetailsModal";
import { ProductCard } from "./CustomerPortal/ProductCard";

interface CustomerPortalProps {
  activeUser: User;
  onRefreshUser: () => void;
}

export const CustomerPortal: React.FC<CustomerPortalProps> = ({
  activeUser,
  onRefreshUser
}) => {
  // Storefront catalog data
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [recommendations, setRecommendations] = useState<{ similar: Product[], trending: Product[], mostPurchased: Product[] }>({
    similar: [], trending: [], mostPurchased: []
  });

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [priceRange, setPriceRange] = useState<number>(30000);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Recent Searches suggestions from localStorage
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem("multimart_recent_searches");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [showRecentDropdown, setShowRecentDropdown] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const saveSearchQuery = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setRecentSearches(prev => {
      const filtered = prev.filter(q => q.toLowerCase() !== trimmed.toLowerCase());
      const updated = [trimmed, ...filtered].slice(0, 5);
      localStorage.setItem("multimart_recent_searches", JSON.stringify(updated));
      return updated;
    });
  };

  const removeSearchQuery = (queryToRemove: string) => {
    setRecentSearches(prev => {
      const updated = prev.filter(q => q !== queryToRemove);
      localStorage.setItem("multimart_recent_searches", JSON.stringify(updated));
      return updated;
    });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowRecentDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Cart & Wishlist & Orders
  const [cart, setCart] = useState<Cart | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Detailed Modal Product state
  const [selectedProduct, setSelectedProduct] = useState<(Product & { reviews?: Review[] }) | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // Tabs for Customer View: "store" | "orders" | "wishlist" | "register-store"
  const [activeTab, setActiveTab] = useState<"store" | "orders" | "wishlist" | "register-store">("store");

  // Registration of vendor store state
  const [regStoreName, setRegStoreName] = useState("");
  const [regStoreDesc, setRegStoreDesc] = useState("");

  // AI Live Pricing & Offer comparison states
  const [aiPricingData, setAiPricingData] = useState<Record<string, {
    amazonPrice: number;
    flipkartPrice: number;
    amazonOffers: string[];
    flipkartOffers: string[];
    aiCardRecommendations: string;
    dealSummaryText: string;
  }>>({});
  const [aiLoadingProductId, setAiLoadingProductId] = useState<string | null>(null);
  const [globalDiscountRate, setGlobalDiscountRate] = useState<number>(0);

  const fetchAiPricing = async (productId: string) => {
    // Already loading or loaded
    if (aiLoadingProductId === productId) return;
    
    setAiLoadingProductId(productId);
    try {
      const res = await fetch(`/api/ai/pricing-analysis?productId=${productId}`);
      if (res.ok) {
        const data = await res.json();
        setAiPricingData(prev => ({
          ...prev,
          [productId]: data
        }));
      } else {
        console.error("Failed to load AI pricing indices");
      }
    } catch (e) {
      console.error("Error fetching AI pricing analyst data", e);
    } finally {
      setAiLoadingProductId(null);
    }
  };

  // Loading indicators
  const [loading, setLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Load basic catalog data
  const loadCatalog = async (active = { current: true }) => {
    setLoading(true);
    try {
      // 1. Fetch products
      const pRes = await fetch(`/api/products?search=${encodeURIComponent(searchQuery)}&category=${selectedCategory === "All" ? "" : selectedCategory}&maxPrice=${priceRange}`);
      const pData = await pRes.json();
      if (pRes.ok && active.current) setProducts(pData);

      // 2. Fetch categories
      const cRes = await fetch("/api/categories");
      const cData = await cRes.json();
      if (cRes.ok && active.current) setCategories(cData);

      // 3. Fetch recommendations
      const rRes = await fetch("/api/recommendations");
      const rData = await rRes.json();
      if (rRes.ok && active.current) setRecommendations(rData);

    } catch (err) {
      console.error("Failed to load catalog data.", err);
    } finally {
      if (active.current) setLoading(false);
    }
  };

  // Load user data
  const loadUserData = async () => {
    try {
      const headers = { "Authorization": `Bearer ${activeUser.id}` };

      // Cart
      const cartRes = await fetch("/api/cart", { headers });
      if (cartRes.ok) {
        const cartData = await cartRes.json();
        setCart(cartData);
      }

      // Wishlist
      const wsRes = await fetch("/api/wishlist", { headers });
      if (wsRes.ok) {
        setWishlist(await wsRes.json());
      }

      // Orders
      setOrdersLoading(true);
      const ordRes = await fetch("/api/orders", { headers });
      if (ordRes.ok) {
        setOrders(await ordRes.json());
      }
    } catch (err) {
      console.error("Failed to load user-specific information.", err);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    const active = { current: true };
    loadCatalog(active);
    return () => {
      active.current = false;
    };
  }, [searchQuery, selectedCategory, priceRange]);

  useEffect(() => {
    loadUserData();
    // Default back to store if user shifts
    setActiveTab("store");
  }, [activeUser]);

  // Utility to show feedback messages
  const triggerFeedback = (text: string, type: "success" | "error" = "success") => {
    setStatusMessage({ text, type });
    setTimeout(() => {
      setStatusMessage(null);
    }, 4500);
  };

  // Add to cart fetch
  const handleAddToCart = async (productId: string, quantity = 1, selectedSize?: string, selectedColor?: string) => {
    try {
      const pIndex = products.findIndex(p => p.id === productId);
      if (pIndex !== -1) {
        const prod = products[pIndex];
        let maxStock = prod.stock;
        if ((selectedSize || selectedColor) && prod.variants) {
          const matchingVar = prod.variants.find(v => 
            (!selectedSize || v.size === selectedSize) && 
            (!selectedColor || v.color === selectedColor)
          );
          if (matchingVar) {
            maxStock = matchingVar.stock;
          }
        }
        if (maxStock < quantity) {
          triggerFeedback(`Cannot add to cart. Only ${maxStock} items in stock for selected specifications.`, "error");
          return;
        }
      }

      const res = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({ productId, quantity, selectedSize, selectedColor })
      });

      const data = await res.json();
      if (res.ok) {
        setCart(data);
        triggerFeedback("Added item to your cart! Checkout is ready when you are.");
      } else {
        triggerFeedback(data.error || "Failed to add product to cart.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error adding to cart.", "error");
    }
  };

  // Direct instant checkout purchase (Buy Now)
  const handleBuyNow = async (productId: string, quantity = 1, selectedSize?: string, selectedColor?: string) => {
    try {
      const pIndex = products.findIndex(p => p.id === productId);
      if (pIndex !== -1) {
        const prod = products[pIndex];
        let maxStock = prod.stock;
        if ((selectedSize || selectedColor) && prod.variants) {
          const matchingVar = prod.variants.find(v => 
            (!selectedSize || v.size === selectedSize) && 
            (!selectedColor || v.color === selectedColor)
          );
          if (matchingVar) {
            maxStock = matchingVar.stock;
          }
        }
        if (maxStock < quantity) {
          triggerFeedback(`Cannot buy. Only ${maxStock} items in stock for selected specifications.`, "error");
          return;
        }
      }

      // 1. Add item to the shopping cart first
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({ productId, quantity, selectedSize, selectedColor })
      });

      const data = await res.json();
      if (res.ok) {
        setCart(data);
        
        // 2. Instantly place order using current discount rate
        const orderRes = await fetch("/api/orders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${activeUser.id}`
          },
          body: JSON.stringify({
            discountPercent: globalDiscountRate
          })
        });
        const orderData = await orderRes.json();

        if (orderRes.ok) {
          triggerFeedback(`Success! Instant Purchase Order #${orderData.id} has been placed. Vendors have been notified!`, "success");
          setCart(null);
          loadCatalog(); // Refresh stocks
          loadUserData(); // Refresh user orders
          setActiveTab("orders"); // Focus orders history tab
        } else {
          triggerFeedback(orderData.error || "Could not complete direct purchase checkout.", "error");
        }
      } else {
        triggerFeedback(data.error || "Failed to add product for instant purchase.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error completing instant purchase.", "error");
    }
  };

  // Remove from cart
  const handleRemoveFromCart = async (productId: string, selectedSize?: string, selectedColor?: string) => {
    try {
      const res = await fetch("/api/cart/remove", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({ productId, selectedSize, selectedColor })
      });
      const data = await res.json();
      if (res.ok) {
        setCart(data);
        triggerFeedback("Item removed from your cart.");
      }
    } catch (err) {
      triggerFeedback("Network error removing item.", "error");
    }
  };

  // Wishlist toggling
  const handleToggleWishlist = async (productId: string) => {
    try {
      const res = await fetch("/api/wishlist/toggle", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({ productId })
      });
      const data = await res.json();
      if (res.ok) {
        setWishlist(data.wishlist);
        triggerFeedback(data.added ? "Product added to your wishlist." : "Product removed from wishlist.");
      }
    } catch (err) {
      triggerFeedback("Network error setting wishlist.", "error");
    }
  };

  // Complete Checkout Place Order
  const handlePlaceOrder = async () => {
    if (!cart || cart.items.length === 0) {
      triggerFeedback("Your cart is empty.", "error");
      return;
    }

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({
          discountPercent: globalDiscountRate
        })
      });
      const data = await res.json();

      if (res.ok) {
        triggerFeedback(`Success! Order #${data.id} has been placed. Vendors have been notified!`);
        setCart(null);
        loadCatalog(); // Refresh stocks
        loadUserData(); // Refresh user orders
        setActiveTab("orders"); // Focus orders history tab
      } else {
        triggerFeedback(data.error || "Could not complete registration of purchase.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error placing order.", "error");
    }
  };

  // Handle product details review modal
  const handleViewProductDetails = async (product: Product) => {
    try {
      const res = await fetch(`/api/products/${product.id}`);
      const data = await res.json();
      if (res.ok) {
        setSelectedProduct(data);
        // Refresh similar recommendations matching this product's category
        const rRes = await fetch(`/api/recommendations?productId=${product.id}`);
        const rData = await rRes.json();
        if (rRes.ok) {
          setRecommendations(rData);
        }
      }
    } catch (err) {
      console.error(err);
      setSelectedProduct(product);
    }
  };

  // Post rating and review
  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${activeUser.id}`
        },
        body: JSON.stringify({
          productId: selectedProduct.id,
          rating: reviewRating,
          comment: reviewComment
        })
      });

      const data = await res.json();
      if (res.ok) {
        triggerFeedback("Thank you! Your feedback has been received and recalculated.");
        setReviewComment("");
        setReviewRating(5);
        // Reload details modal
        handleViewProductDetails(selectedProduct);
        // Refresh catalog to see correct star value
        loadCatalog();
      } else {
        triggerFeedback(data.error || "Failed to save review.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error posting review.", "error");
    }
  };

  // Store creation application form
  const handleRegisterStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regStoreName || !regStoreDesc) {
      triggerFeedback("Please enter both a Store Name and a detailed description.", "error");
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: activeUser.name,
          email: activeUser.email,
          password: "vendor123", // default or same password since we swap roles
          role: UserRole.VENDOR,
          storeName: regStoreName,
          storeDescription: regStoreDesc
        })
      });

      const data = await res.json();
      if (res.ok) {
        triggerFeedback(`Store registration processed! Your shop "${regStoreName}" is now pending admin approval.`);
        setRegStoreName("");
        setRegStoreDesc("");
        onRefreshUser(); // Sync up to find new role stores
      } else {
        triggerFeedback(data.error || "Failed to request shop registration.", "error");
      }
    } catch (err) {
      triggerFeedback("Network error submitting store signup.", "error");
    }
  };

  // Visual pricing stats calculations
  const cartSubtotal = cart?.items.reduce((sum, item) => {
    const discountedPrice = Math.round(item.price * (1 - globalDiscountRate / 100));
    return sum + discountedPrice * item.quantity;
  }, 0) || 0;
  const cartShipping = cartSubtotal >= 11000 ? 0 : (cartSubtotal > 0 ? 800 : 0);
  const cartTotal = cartSubtotal + cartShipping;

  return (
    <div id="customer-portal-root" className="min-h-screen bg-neutral-50 text-neutral-850 pb-20 font-sans">
      {/* Top Welcome Title Grid */}
      <div className="bg-white border-b border-neutral-100 py-6 px-6 md:px-12 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-blue-600 font-mono font-semibold uppercase tracking-wider mb-1">
            Browse MultiMart Marketplace
          </div>
          <h1 className="text-2xl font-bold text-neutral-950 flex items-center gap-2">
            Welcome, <span className="text-blue-600">{activeUser.name}</span>!
          </h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            Discover catalog gear, order from multiple approved stores, and track shipping.
          </p>
        </div>

        {/* Tab Controls */}
        <div id="customer-nav-tabs" className="flex items-center gap-1.5 overflow-x-auto py-1">
          <button
            onClick={() => setActiveTab("store")}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap ${
              activeTab === "store"
                ? "bg-neutral-900 text-white shadow-sm"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            }`}
          >
            🛒 Marketplace Catalog
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === "orders"
                ? "bg-neutral-900 text-white shadow-sm"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            }`}
          >
            📋 Order History ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab("wishlist")}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === "wishlist"
                ? "bg-neutral-900 text-white shadow-sm"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            }`}
          >
            ❤️ Wishlist ({wishlist.length})
          </button>
          <button
            onClick={() => setActiveTab("register-store")}
            className={`cursor-pointer px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1 flex-row bg-amber-500/10 text-amber-800 border border-amber-500/25 hover:bg-amber-500/20`}
          >
            <Store className="w-3.5 h-3.5 text-amber-600" />
            Become a Seller
          </button>
        </div>
      </div>

      {/* Global Dashboard Prominent Top Search Bar */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 pt-6">
        <div className="relative w-full shadow-sm bg-white rounded-2xl border border-neutral-200 p-4 md:p-5 flex flex-col md:flex-row items-center gap-4">
          <div ref={searchContainerRef} className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              placeholder="Search gear, headphones, electronics, category, prices, or store tags..."
              value={searchQuery}
              onFocus={() => setShowRecentDropdown(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  saveSearchQuery(searchQuery);
                  setShowRecentDropdown(false);
                }
              }}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== "store") {
                  setActiveTab("store"); // auto-focus store list if searching!
                }
              }}
              className="w-full bg-neutral-50/70 hover:bg-neutral-50 focus:bg-white border border-neutral-200 focus:border-blue-500 rounded-xl py-3 pl-12 pr-12 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all text-neutral-850 placeholder-neutral-400 font-sans"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="cursor-pointer absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold text-neutral-400 hover:text-neutral-700 bg-neutral-200 hover:bg-neutral-300 px-2 py-1 rounded"
              >
                Reset
              </button>
            )}

            {/* Recent Searches Suggestions List container */}
            {showRecentDropdown && recentSearches.length > 0 && (
              <div id="recent-search-dropdown" className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl border border-neutral-200 shadow-lg z-50 overflow-hidden">
                <div className="px-4 py-2 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between text-[11px] font-semibold text-neutral-400 uppercase tracking-wider font-mono">
                  <span>⏰ Recent Searches</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setRecentSearches([]);
                      localStorage.removeItem("multimart_recent_searches");
                    }}
                    className="cursor-pointer hover:text-red-600 transition-colors capitalize font-sans"
                  >
                    Clear All
                  </button>
                </div>
                <div className="divide-y divide-neutral-100 max-h-60 overflow-y-auto">
                  {recentSearches.map((query, index) => (
                    <div
                      key={index}
                      onClick={() => {
                        setSearchQuery(query);
                        if (activeTab !== "store") {
                          setActiveTab("store");
                        }
                        setShowRecentDropdown(false);
                      }}
                      className="group cursor-pointer flex items-center justify-between px-4 py-3 hover:bg-neutral-50 transition-colors text-sm text-neutral-700 font-sans font-medium"
                    >
                      <div className="flex items-center gap-2.5">
                        <RotateCcw className="w-3.5 h-3.5 text-neutral-400 group-hover:text-neutral-600 transition-colors" />
                        <span>{query}</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSearchQuery(query);
                        }}
                        className="cursor-pointer text-xs text-neutral-400 hover:text-red-500 rounded p-1 hover:bg-neutral-100 transition-all font-mono"
                        title="Delete query"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono shrink-0 select-none">
            <span>🔴 Realtime Instant Search Engine</span>
          </div>
        </div>
      </div>

      {/* Persistent Toast Alert */}
      {statusMessage && (
        <div 
          id="global-alert-toast"
          className={`fixed bottom-6 right-6 z-50 rounded-xl p-4 shadow-xl border flex items-start gap-3 max-w-sm transition-all duration-300 transform scale-100 ${
            statusMessage.type === "success" 
              ? "bg-emerald-50 border-emerald-200 text-emerald-900" 
              : "bg-rose-50 border-rose-200 text-rose-900"
          }`}
        >
          <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${statusMessage.type === "success" ? "text-emerald-600" : "text-rose-600"}`} />
          <div>
            <div className="text-xs font-mono font-bold tracking-wider uppercase mb-0.5">
              {statusMessage.type === "success" ? "CONFIRMED" : "NOTICE"}
            </div>
            <div className="text-sm font-medium">{statusMessage.text}</div>
          </div>
        </div>
      )}

      {/* CORE WRAPPER BODY Layout */}
      <div className="max-w-7xl mx-auto px-4 md:px-6 mt-8">
        
        {/* TAB 1: STORE FRONT MARKETPLACE */}
        {activeTab === "store" && (
          <>
            {/* Promotional Banners */}
            <PromotionalBanners
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                setSearchQuery(""); // Clear text search to show all available products of this type
              }}
              onSetSearchQuery={setSearchQuery}
              triggerToast={(msg, type) => triggerFeedback(msg, type)}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
              {/* Filters Sidebar (Left 3-cols) */}
              <div id="store-filters-sidebar" className="lg:col-span-3 bg-white border border-neutral-100 rounded-2xl p-5 shadow-sm sticky top-24">
                <div className="flex justify-end pb-4 border-b border-neutral-100 mb-5">
                  <button 
                    onClick={() => {
                      setSelectedCategory("All");
                      setPriceRange(30000);
                      setSearchQuery("");
                    }}
                    className="cursor-pointer text-[10px] font-mono tracking-wider font-semibold text-neutral-500 hover:text-blue-600 transition-colors uppercase"
                  >
                    Clear All
                  </button>
                </div>

                {/* Link Scanner Special Feature */}
                <div className="mb-6">
                  <LinkScanner />
                </div>

                {/* Max Price slider */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-neutral-600 uppercase tracking-widest">
                      Max Price
                    </span>
                    <span className="text-sm font-mono font-bold text-neutral-850">
                      ₹{priceRange.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="500"
                    max="30000"
                    step="500"
                    value={priceRange}
                    onChange={(e) => setPriceRange(Number(e.target.value))}
                    className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-450 font-mono mt-1">
                    <span>₹500</span>
                    <span>₹15,000</span>
                    <span>₹30,000</span>
                  </div>
                </div>

                {/* AI Dynamic Price Slasher Control Center */}
                <div className="mt-6 pt-5 border-t border-dashed border-neutral-200">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider flex items-center gap-1">
                      <Percent className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                      AI Price Rate Slasher
                    </h4>
                    {globalDiscountRate > 0 && (
                      <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded animate-bounce">
                        -{globalDiscountRate}% Off
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-neutral-550 leading-relaxed mb-3">
                    Match direct regional factory rates to bypass intermediary transport markup. Pull the slider to reduce values instantly!
                  </p>

                  {/* Interactive Slider */}
                  <div className="space-y-1">
                    <input
                      type="range"
                      min="0"
                      max="50"
                      step="5"
                      value={globalDiscountRate}
                      onChange={(e) => {
                        const rate = Number(e.target.value);
                        setGlobalDiscountRate(rate);
                        if (rate > 0) {
                          triggerFeedback(`Price rates reduced globally by ${rate}%! Add items to cart to checkout cheaper.`, "success");
                        } else {
                          triggerFeedback("Resetting pricing to standard rates.");
                        }
                      }}
                      className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                    <div className="flex justify-between text-[9px] text-neutral-450 font-mono">
                      <span>Standard</span>
                      <span>25% Slashed</span>
                      <span>50% Max Red</span>
                    </div>
                  </div>

                  {/* Fast Preset Controls */}
                  <div className="grid grid-cols-4 gap-1 mt-3">
                    <button
                      onClick={() => {
                        setGlobalDiscountRate(0);
                        triggerFeedback("Reset prices to initial market indices.");
                      }}
                      className={`px-1 py-1 rounded text-[8px] font-bold uppercase transition-all ${
                        globalDiscountRate === 0
                          ? "bg-neutral-900 text-white shadow-sm"
                          : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                      }`}
                    >
                      0% Off
                    </button>
                    <button
                      onClick={() => {
                        setGlobalDiscountRate(15);
                        triggerFeedback("Applied 15% wholesale direct price reduction!", "success");
                      }}
                      className={`px-1 py-1 rounded text-[8px] font-bold uppercase transition-all ${
                        globalDiscountRate === 15
                          ? "bg-indigo-600 text-white shadow-sm font-black"
                          : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                      }`}
                    >
                      15% Off
                    </button>
                    <button
                      onClick={() => {
                        setGlobalDiscountRate(30);
                        triggerFeedback("Applied 30% intense clearance discount rate!", "success");
                      }}
                      className={`px-1 py-1 rounded text-[8px] font-bold uppercase transition-all ${
                        globalDiscountRate === 30
                          ? "bg-indigo-600 text-white shadow-sm font-black"
                          : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                      }`}
                    >
                      30% Off
                    </button>
                    <button
                      onClick={() => {
                        setGlobalDiscountRate(50);
                        triggerFeedback("Applied ultra maximum 50% factory-level clearance rate!", "success");
                      }}
                      className={`px-1 py-1 rounded text-[8px] font-bold uppercase transition-all ${
                        globalDiscountRate === 50
                          ? "bg-emerald-600 text-white shadow-sm font-black animate-pulse"
                          : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                      }`}
                    >
                      50% Max
                    </button>
                  </div>
                </div>
              </div>

              {/* Core Store Listing + Recommendations (Middle 6-cols) */}
              <div className="lg:col-span-6 space-y-10">
                
                {/* Marketing Banner */}
                <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white rounded-2xl p-6 shadow-md relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-5 translate-y-5 animate-pulse">
                    <Sparkles className="w-64 h-64" />
                  </div>
                  <span className="bg-amber-400 text-black font-extrabold uppercase text-[9px] tracking-wider px-2 py-0.5 rounded-full">
                    FREE SHIPPING
                  </span>
                  <h2 className="text-xl font-bold tracking-tight mt-2.5">
                    Premium Multi-Vendor Goods
                  </h2>
                  <p className="text-xs text-white/85 mt-1 max-w-sm">
                    Orders over ₹11,000 qualify for next-day priority transit. Support verified small vendors directly!
                  </p>
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-medium bg-white/10 w-fit px-3 py-1 rounded-lg">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300" />
                    <span>Real persistence database activated.</span>
                  </div>
                </div>

                {/* Product Listing Catalog */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-neutral-900 font-sans">
                      Products Catalog ({products.length})
                    </h3>
                    <span className="text-xs text-neutral-450 font-mono">
                      Showing {selectedCategory} products
                    </span>
                  </div>

                  {loading ? (
                    <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-neutral-150">
                      <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                      <p className="text-xs text-neutral-450 mt-2 font-mono">Loading marketplace catalog...</p>
                    </div>
                  ) : products.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-dashed border-neutral-200 px-6 text-center">
                      <Search className="w-10 h-10 text-neutral-300 mb-2" />
                      <p className="text-sm font-semibold text-neutral-700 font-sans">No products found matching filters</p>
                      <p className="text-xs text-neutral-450 mt-1 max-w-xs font-sans">
                        Try lowering price caps, adjusting keywords, or clearing selected categories.
                      </p>
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setSelectedCategory("All");
                          setPriceRange(30000);
                        }}
                        className="cursor-pointer mt-4 bg-neutral-900 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-neutral-850 transition-colors uppercase tracking-wider"
                      >
                        Reset Stores Catalog
                      </button>
                    </div>
                  ) : (
                    <div id="products-grid-customer" className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {products.map((p) => (
                        <ProductCard
                          key={p.id}
                          product={p}
                          isFavorited={wishlist.includes(p.id)}
                          globalDiscountRate={globalDiscountRate}
                          aiPricingData={aiPricingData}
                          aiLoadingProductId={aiLoadingProductId}
                          onFetchAiPricing={fetchAiPricing}
                          onToggleWishlist={handleToggleWishlist}
                          onViewProductDetails={handleViewProductDetails}
                          onAddToCart={handleAddToCart}
                          onBuyNow={handleBuyNow}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Split/Separated Recommendations system */}
                <SmartRecommendations
                  recommendations={recommendations}
                  onViewProductDetails={handleViewProductDetails}
                />

              </div>

              {/* Shopping Cart Drawer Panel (Right 3-cols) */}
              <div className="lg:col-span-3">
                <CartSidebar
                  cart={cart}
                  globalDiscountRate={globalDiscountRate}
                  cartSubtotal={cartSubtotal}
                  cartShipping={cartShipping}
                  cartTotal={cartTotal}
                  onRemoveFromCart={handleRemoveFromCart}
                  onPlaceOrder={handlePlaceOrder}
                />
              </div>

            </div>
          </>
        )}

        {/* TAB 2: ORDER HISTORY */}
        {activeTab === "orders" && (
          <div className="max-w-4xl mx-auto">
            <h3 className="text-xl font-bold text-neutral-900 mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5 text-neutral-700" />
              Your MultiMart Order Logs & Dispatches
            </h3>

            {ordersLoading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white border border-neutral-100 rounded-2xl">
                <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                <p className="text-xs text-neutral-400 mt-2 font-mono">Accessing order history logs...</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16 bg-white border border-dashed border-neutral-200 rounded-2xl px-6">
                <FileText className="w-12 h-12 text-neutral-200 mx-auto mb-3" />
                <p className="text-sm font-semibold text-neutral-700 font-sans">No placed orders found</p>
                <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto font-sans">
                  Once you place a checkout order from the cart, invoices and shipment tracking statuses will stream here live.
                </p>
                <button
                  onClick={() => setActiveTab("store")}
                  className="cursor-pointer mt-5 bg-blue-600 text-white text-xs font-semibold px-4.5 py-1.5 rounded-xl hover:bg-blue-700 hover:scale-103 transition-transform"
                >
                  Browse Store Items Now
                </button>
              </div>
            ) : (
              <div id="customer-orders-list" className="space-y-6">
                {orders.map((ord) => (
                  <div key={ord.id} className="bg-white border border-neutral-100 rounded-2xl overflow-hidden shadow-sm">
                    {/* Header bar of order */}
                    <div className="bg-neutral-50 px-5 py-4 border-b border-neutral-100 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div>
                          <span className="text-[10px] font-mono tracking-wider text-neutral-400 block uppercase">
                            ORDER LOG ID
                          </span>
                          <span className="text-sm font-bold font-mono text-neutral-900">
                            #{ord.id}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono tracking-wider text-neutral-400 block uppercase">
                            PLACED ON
                          </span>
                          <span className="text-xs text-neutral-700 font-mono">
                            {new Date(ord.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono tracking-wider text-neutral-400 block uppercase">
                            TOTAL AMOUNT
                          </span>
                          <span className="text-xs text-neutral-900 font-mono font-bold">
                            ₹{ord.totalAmount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>

                      {/* Dynamic status custom badge */}
                      <div>
                        {ord.status === OrderStatus.PENDING && (
                          <span className="bg-amber-100 text-amber-850 text-xs font-semibold font-mono uppercase px-3 py-1 rounded-full border border-amber-250">
                            ⏳ Pending Confirmation
                          </span>
                        )}
                        {ord.status === OrderStatus.CONFIRMED && (
                          <span className="bg-blue-50 text-blue-700 text-xs font-semibold font-mono uppercase px-3 py-1 rounded-full border border-blue-200 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5 text-blue-600" />
                            Confirmed Shop Order
                          </span>
                        )}
                        {ord.status === OrderStatus.SHIPPED && (
                          <span className="bg-indigo-50 text-indigo-700 text-xs font-semibold font-mono uppercase px-3 py-1 rounded-full border border-indigo-200">
                            🚚 In Transit (Shipped)
                          </span>
                        )}
                        {ord.status === OrderStatus.DELIVERED && (
                          <span className="bg-emerald-50 text-emerald-800 text-xs font-semibold font-mono uppercase px-3 py-1 rounded-full border border-emerald-250">
                            📦 Delivered Successfully
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Order items inside */}
                    <div className="px-5 py-4 space-y-4">
                      {ord.items.map((item, idx) => (
                        <div key={idx} className="flex flex-wrap items-center justify-between py-2 border-b border-dotted border-neutral-100 last:border-0 gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-neutral-100 rounded-md overflow-hidden flex-shrink-0">
                              <div className="w-full h-full bg-blue-100 flex items-center justify-center text-blue-800 font-mono text-[9px] font-bold">
                                ITEM
                              </div>
                            </div>
                            <div>
                              <h5 className="text-xs font-bold text-neutral-850 line-clamp-1">
                                {item.title}
                              </h5>
                              <p className="text-[10px] text-neutral-400 font-mono">
                                Vendor Store ID: {item.vendorId}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-6">
                            <div className="text-right">
                              <span className="text-[10px] text-neutral-400 block font-mono">PRICE UNIT</span>
                              <span className="text-xs text-neutral-800 font-mono">₹{item.price.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-neutral-400 block font-mono">QTY</span>
                              <span className="text-xs text-neutral-800 font-mono">{item.quantity}</span>
                            </div>
                            <div className="text-right min-w-[3.5rem]">
                              <span className="text-[10px] text-neutral-400 block font-mono">SUBTOTAL</span>
                              <span className="text-xs font-mono font-bold text-neutral-950">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                            </div>

                            {/* Review item button if Delivered */}
                            {ord.status === OrderStatus.DELIVERED && (
                              <button
                                onClick={() => {
                                  const pr = products.find(p => p.id === item.productId);
                                  if (pr) {
                                    handleViewProductDetails(pr);
                                  } else {
                                    triggerFeedback("Opening review options. Tap 'Marketplace' to review matching product listing.", "success");
                                  }
                                }}
                                className="cursor-pointer bg-amber-400 hover:bg-amber-500 text-black text-[9px] font-bold uppercase py-1 px-2.5 rounded shadow-sm transition-transform hover:scale-102 flex items-center gap-0.5"
                              >
                                <Star className="w-3 h-3 fill-current text-current" />
                                Rate Product
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: WISHLIST */}
        {activeTab === "wishlist" && (
          <div className="max-w-4xl mx-auto">
            <h3 className="text-xl font-bold text-neutral-900 mb-6 flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-500 fill-red-500" />
              Your Wishlist Favorites ({wishlist.length})
            </h3>

            {wishlist.length === 0 ? (
              <div className="text-center py-16 bg-white border border-dashed border-neutral-200 rounded-2xl px-6">
                <Heart className="w-12 h-12 text-neutral-200 mx-auto mb-3" />
                <p className="text-sm font-semibold text-neutral-700 font-sans">Wishlist empty</p>
                <p className="text-xs text-neutral-450 mt-1 max-w-sm mx-auto font-sans">
                  Heart catalog products, and they'll gather here dynamically for instant additions to cart.
                </p>
                <button
                  onClick={() => setActiveTab("store")}
                  className="cursor-pointer mt-5 bg-neutral-900 text-white text-xs font-semibold px-4.5 py-1.5 rounded-xl hover:bg-neutral-800 hover:scale-103 transition-transform"
                >
                  Explore Storefront Catalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {products
                  .filter((p) => wishlist.includes(p.id))
                  .map((p) => (
                    <div key={p.id} className="bg-white border border-neutral-100 rounded-xl p-4 shadow-sm flex flex-col group relative">
                      {/* Heart option */}
                      <button
                        onClick={() => handleToggleWishlist(p.id)}
                        className="cursor-pointer absolute top-3 right-3 bg-white hover:bg-neutral-150 p-1.5 rounded-full border border-neutral-100 text-neutral-600"
                      >
                        <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                      </button>

                      <img src={p.imageUrl} alt={p.title} className="w-full h-32 object-cover rounded-lg mb-3" />
                      <h4 className="font-bold text-neutral-850 group-hover:text-blue-600 transition-colors text-sm line-clamp-1 font-sans">{p.title}</h4>
                      <p className="text-xs text-neutral-400 mt-1 line-clamp-2 font-sans">{p.description}</p>
                      <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between">
                        <span className="text-base font-mono font-bold">₹{p.price.toLocaleString('en-IN')}</span>
                        <button
                          onClick={() => handleAddToCart(p.id, 1)}
                          className="cursor-pointer bg-neutral-900 text-white text-[10px] font-bold uppercase px-3 py-1 rounded hover:bg-neutral-850 font-sans"
                        >
                          Checkout
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: REGISTER VENDOR STORE */}
        {activeTab === "register-store" && (
          <SellerRegistration
            activeUser={activeUser}
            regStoreName={regStoreName}
            setRegStoreName={setRegStoreName}
            regStoreDesc={regStoreDesc}
            setRegStoreDesc={setRegStoreDesc}
            onSubmit={handleRegisterStore}
          />
        )}

      </div>

      {/* MODAL WINDOW: PRODUCT DETAILS VIEW & REVIEWS FORM */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          globalDiscountRate={globalDiscountRate}
          aiPricingData={aiPricingData}
          aiLoadingProductId={aiLoadingProductId}
          onFetchAiPricing={fetchAiPricing}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
          reviewRating={reviewRating}
          setReviewRating={setReviewRating}
          reviewComment={reviewComment}
          setReviewComment={setReviewComment}
          onPostReview={handlePostReview}
        />
      )}

    </div>
  );
};
