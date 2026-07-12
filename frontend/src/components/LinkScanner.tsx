import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link, Sparkles, AlertCircle, ShoppingBag, ArrowRight, Tag, CheckCircle, RefreshCw } from "lucide-react";

interface ScannedPlatform {
  name: string;
  price: number;
  promo?: string;
  shipping: string;
  delivery: string;
  status: string;
  logoColor: string;
}

interface ScannedProductResult {
  title: string;
  imageUrl: string;
  category: string;
  platforms: ScannedPlatform[];
  bestDealText: string;
  originalPlatformParsed: string;
}

export const LinkScanner: React.FC = () => {
  const [inputUrl, setInputUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<ScannedProductResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Analyze the URL and mock a highly intelligent response
  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) {
      setError("Please paste a valid product web link first.");
      return;
    }

    if (!inputUrl.startsWith("http://") && !inputUrl.startsWith("https://") && !inputUrl.includes(".")) {
      setError("Please enter a valid URL (e.g., https://amazon.in/product-name).");
      return;
    }

    setError(null);
    setIsScanning(true);
    setResult(null);

    // Simulate smart scanning sequence
    setTimeout(() => {
      const urlLower = inputUrl.toLowerCase();
      let title = "Premium Ergonomic Multi-Fit Article";
      let category = "Fashion & Home Accessories";
      let imageUrl = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80"; // default watch
      let mmPrice = 2499; // MultiMart price

      // Extract platform name for context
      let parsedPlatform = "Amazon India";
      if (urlLower.includes("flipkart.com")) {
        parsedPlatform = "Flipkart";
      } else if (urlLower.includes("myntra.com")) {
        parsedPlatform = "Myntra";
      } else if (urlLower.includes("croma.com")) {
        parsedPlatform = "Croma Digital";
      } else if (urlLower.includes("amazon")) {
        parsedPlatform = "Amazon India";
      } else {
        parsedPlatform = "Third-Party Store";
      }

      // Keyword matching matching real products for consistency
      if (urlLower.includes("headphone") || urlLower.includes("ears") || urlLower.includes("noise") || urlLower.includes("sonic")) {
        title = "Noise-Cancelling Wireless Headphones";
        category = "Electronics";
        imageUrl = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80";
        mmPrice = 12499;
      } else if (urlLower.includes("keyboard") || urlLower.includes("key") || urlLower.includes("mechanical") || urlLower.includes("tactile")) {
        title = "Ergonomic Mechanical Keyboard";
        category = "Electronics";
        imageUrl = "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=80";
        mmPrice = 4499;
      } else if (urlLower.includes("watch") || urlLower.includes("fitness") || urlLower.includes("amoled")) {
        title = "Amoled Smart Fitness Watch";
        category = "Electronics";
        imageUrl = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80";
        mmPrice = 3299;
      } else if (urlLower.includes("dress") || urlLower.includes("gown") || urlLower.includes("summer") || urlLower.includes("midi") || urlLower.includes("wear")) {
        if (urlLower.includes("summer") || urlLower.includes("midi") || urlLower.includes("floral")) {
          title = "Floral Summer Midi Dress";
          imageUrl = "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&auto=format&fit=crop&q=80";
          mmPrice = 1299;
        } else {
          title = "Elegant Pure Silk Evening Gown";
          imageUrl = "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&auto=format&fit=crop&q=80";
          mmPrice = 3499;
        }
        category = "Fashion & Apparel";
      } else if (urlLower.includes("slipper") || urlLower.includes("slide") || urlLower.includes("footwear") || urlLower.includes("shod") || urlLower.includes("cozy") || urlLower.includes("indoor")) {
        if (urlLower.includes("cozy") || urlLower.includes("memory") || urlLower.includes("indoor")) {
          title = "Memory Foam Indoor Slippers";
          imageUrl = "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=600&auto=format&fit=crop&q=80";
          mmPrice = 499;
        } else {
          title = "Cushioned Waterproof Slide Slippers";
          imageUrl = "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&auto=format&fit=crop&q=80";
          mmPrice = 399;
        }
        category = "Fashion & Apparel";
      } else if (urlLower.includes("shoes") || urlLower.includes("running") || urlLower.includes("sneaker") || urlLower.includes("sneakers") || urlLower.includes("athletic")) {
        if (urlLower.includes("running") || urlLower.includes("pro") || urlLower.includes("athletic")) {
          title = "Pro-Lite Athletic Running Shoes";
          imageUrl = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80";
          mmPrice = 2999;
        } else {
          title = "Classic Leather Urban Sneakers";
          imageUrl = "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80";
          mmPrice = 2199;
        }
        category = "Fashion & Apparel";
      } else if (urlLower.includes("backpack") || urlLower.includes("bag") || urlLower.includes("travel")) {
        title = "Waterproof Minimalist Backpack";
        category = "Fashion & Apparel";
        imageUrl = "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80";
        mmPrice = 2499;
      } else if (urlLower.includes("journal") || urlLower.includes("book") || urlLower.includes("write") || urlLower.includes("diary")) {
        title = "Hardcover Classic Leather Journal";
        category = "Books & Stationery";
        imageUrl = "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600&auto=format&fit=crop&q=80";
        mmPrice = 599;
      } else if (urlLower.includes("flask") || urlLower.includes("bottle") || urlLower.includes("steel") || urlLower.includes("insulated")) {
        title = "Double-Walled Steel Flask";
        category = "Sports & Outdoors";
        imageUrl = "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80";
        mmPrice = 899;
      } else if (urlLower.includes("brewer") || urlLower.includes("coffee") || urlLower.includes("tea") || urlLower.includes("french")) {
        title = "French Press Borosilicate Brewer";
        category = "Home & Kitchen";
        imageUrl = "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&auto=format&fit=crop&q=80";
        mmPrice = 1199;
      } else {
        // Dynamic generic parsing if doesn't match above
        // Extract plausible title from URL
        try {
          const pathSegments = new URL(inputUrl).pathname.split("/");
          const cleanName = pathSegments.find(s => s && s.length > 5 && !s.includes(".") && isNaN(Number(s)));
          if (cleanName) {
            title = cleanName
              .replace(/[-_]+/g, " ")
              .split(" ")
              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
              .slice(0, 4)
              .join(" ");
          }
        } catch {
          // fallback
        }
      }

      // Generate competitive price structures where standard eCommerce matches MRP, and MultiMart delivers best rates
      const amazonPrice = Math.round(mmPrice * 1.15);
      const flipkartPrice = Math.round(mmPrice * 1.08);

      const platforms: ScannedPlatform[] = [
        {
          name: "MultiMart App (Us)",
          price: mmPrice,
          promo: mmPrice > 5000 ? "Use TECHBOOST for ₹1000 off" : mmPrice > 1200 ? "SUMMER40 code applies" : "Direct Small Vendor Price",
          shipping: mmPrice >= 12000 ? "FREE Premium" : "₹800 Express",
          delivery: "Express 1-2 Days",
          status: "cheapest",
          logoColor: "bg-blue-600",
        },
        {
          name: "Flipkart",
          price: flipkartPrice,
          promo: "10% Instant Card Discount",
          shipping: "FREE Standard",
          delivery: "2-3 Days",
          status: "normal",
          logoColor: "bg-amber-500",
        },
        {
          name: "Amazon India",
          price: amazonPrice,
          promo: "Apply coupon for ₹150 off",
          shipping: "FREE Prime",
          delivery: "Next Day",
          status: "expensive",
          logoColor: "bg-orange-600",
        }
      ].sort((a,b) => a.price - b.price); // Lowest price first

      setResult({
        title,
        imageUrl,
        category,
        platforms,
        bestDealText: `MultiMart direct-from-vendor pricing saves you ${Math.max(0, amazonPrice - mmPrice).toLocaleString('en-IN')} off Amazon standard pricing!`,
        originalPlatformParsed: parsedPlatform,
      });
      setIsScanning(false);
    }, 1500);
  };

  return (
    <div id="price-comparer-scanner-widget" className="bg-gradient-to-br from-neutral-900 to-neutral-950 text-white rounded-2xl p-5 shadow-xl border border-neutral-800">
      <div className="flex items-center gap-2 mb-3">
        <div className="bg-blue-500/10 text-blue-400 p-1.5 rounded-lg border border-blue-500/20">
          <Sparkles className="w-4.5 h-4.5 animate-pulse" />
        </div>
        <div>
          <h3 className="font-bold text-sm tracking-tight">AI Multi-Platform Scanner</h3>
          <p className="text-[10px] text-neutral-400">Scan any link to instantly find matching prices & discounts</p>
        </div>
      </div>

      <form onSubmit={handleScan} className="space-y-3">
        <div className="relative">
          <Link className="absolute left-3 top-3 w-4 h-4 text-neutral-500" />
          <input
            type="text"
            placeholder="Paste Amazon, Flipkart, or Myntra link..."
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            disabled={isScanning}
            className="w-full bg-neutral-900/50 border border-neutral-800 focus:border-blue-600 focus:outline-none rounded-xl py-2.5 pl-9 pr-4 text-xs font-mono placeholder:text-neutral-500 text-neutral-200 transition-all"
          />
        </div>

        {error && (
          <div className="flex items-center gap-1.5 text-rose-400 text-[10px] bg-rose-500/10 p-2 rounded-lg border border-rose-500/20">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isScanning}
          className="cursor-pointer w-full bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-800 transition-colors py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
        >
          {isScanning ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing product details...</span>
            </>
          ) : (
            <>
              <span>Compare & Lock Lowest Price</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>

      {/* RENDER DYNAMIC LIVE RESULTS */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 pt-4 border-t border-neutral-800 space-y-4"
          >
            {/* Scanned product banner row */}
            <div className="flex gap-3 bg-neutral-900/50 p-2.5 rounded-xl border border-neutral-800">
              <img
                src={result.imageUrl}
                alt={result.title}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-lg object-cover shrink-0 border border-neutral-800"
              />
              <div className="min-w-0 flex-1">
                <span className="text-[9px] uppercase font-mono bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded font-bold">
                  {result.category}
                </span>
                <h4 className="text-xs font-semibold text-neutral-100 truncate mt-1 leading-tight">{result.title}</h4>
                <p className="text-[9px] text-emerald-400 mt-0.5 font-mono">Parsed Source: {result.originalPlatformParsed}</p>
              </div>
            </div>

            {/* Platform Comparison List */}
            <div className="space-y-2">
              <span className="text-[9px] text-neutral-400 uppercase tracking-widest block font-mono pl-0.5">Comparable Price Matrices (INR)</span>
              
              {result.platforms.map((platform, index) => (
                <div
                  key={platform.name}
                  className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                    platform.status === "cheapest"
                      ? "bg-blue-600/10 border-blue-500/30 text-white"
                      : "bg-neutral-900/40 border-neutral-800 text-neutral-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-6 rounded-full ${platform.logoColor}`} />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold font-sans">{platform.name}</span>
                        {platform.status === "cheapest" && (
                          <span className="text-[9px] font-black tracking-wider bg-emerald-500 text-black px-1 py-0.2 rounded uppercase">Best Value</span>
                        )}
                      </div>
                      <span className="text-[9px] text-neutral-400 block mt-0.5">{platform.promo || "No direct promos available"}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-bold font-mono text-white block">₹{platform.price.toLocaleString('en-IN')}</span>
                    <span className="text-[9px] text-neutral-500 font-mono italic">{platform.shipping} shipping</span>
                  </div>
                </div>
              ))}
            </div>

            {/* AI Summary Recommendation Box */}
            <div className="p-3 bg-blue-950/20 text-neutral-300 border border-blue-900/20 rounded-xl text-[11px] leading-relaxed flex items-start gap-2">
              <Tag className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-blue-200">Deal Analyzer:</strong> {result.bestDealText}
                <div className="text-[9px] text-neutral-400 mt-1 font-mono">Please key in the title into MultiMart Keywords search above to add to cart!</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
