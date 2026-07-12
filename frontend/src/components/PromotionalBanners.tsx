import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Tag, Sparkles, Flame, Clock, Truck, ChevronLeft, ChevronRight, Copy, CheckCircle2 } from "lucide-react";

interface PromoOffer {
  id: string;
  title: string;
  badge: string;
  description: string;
  code?: string;
  buttonText: string;
  categoryFilter?: string;
  searchFilter?: string;
  gradient: string;
  icon: React.ReactNode;
  expiryText: string;
}

interface PromotionalBannersProps {
  onSelectCategory: (category: string) => void;
  onSetSearchQuery: (query: string) => void;
  triggerToast: (message: string, type: "success" | "error") => void;
}

export const PromotionalBanners: React.FC<PromotionalBannersProps> = ({
  onSelectCategory,
  onSetSearchQuery,
  triggerToast,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const banners: PromoOffer[] = [
    {
      id: "promo_summer",
      badge: "LIMITED SUMMER SALE",
      title: "Summer Fashion Blowout! ☀️",
      description: "Breezy dresses, cozy slippers, and urban leather sneakers at incredibly reasonable prices based on hot trends.",
      code: "SUMMER40",
      buttonText: "Shop Summer Collection",
      categoryFilter: "Fashion & Apparel",
      gradient: "from-amber-500 via-orange-600 to-rose-600",
      expiryText: "Ends in 4 hours!",
      icon: <Flame className="w-5 h-5 text-amber-200 animate-pulse" />,
    },
    {
      id: "promo_tech",
      badge: "FLASH DEAL",
      title: "Acoustic & Tech Lightning Sale ⚡",
      description: "Upgrade your workspace with premium ANC Wireless Headphones & Mechanical Keyboards. Lowest prices in India matched with Flipkart and Amazon.",
      code: "TECHBOOST",
      buttonText: "Explore Tech Deals",
      categoryFilter: "Electronics",
      gradient: "from-blue-600 via-indigo-700 to-violet-800",
      expiryText: "Hurry, limited stock remaining!",
      icon: <Sparkles className="w-5 h-5 text-indigo-300" />,
    },
    {
      id: "promo_stationery",
      badge: "BACK TO WORK",
      title: "Creative Tools & Craft Essentials ✒️",
      description: "Hardcover classic leather journals and double-walled stainless flasks at unmissable rates.",
      code: "CRAFT15",
      buttonText: "Browse Books & Gear",
      categoryFilter: "Books & Stationery",
      gradient: "from-emerald-600 to-teal-800",
      expiryText: "Special pricing this week only",
      icon: <Tag className="w-5 h-5 text-emerald-200" />,
    },
    {
      id: "promo_shipping",
      badge: "DELIVERY BONUS",
      title: "FREE next-day Priority Shipping! 🚚",
      description: "Any order combined across our stores that crosses ₹12,000 gets complimentary lightning fast, premium transit.",
      buttonText: "Check Free Shipping Items",
      gradient: "from-neutral-900 via-neutral-800 to-neutral-700",
      expiryText: "Applied automatically at checkout",
      icon: <Truck className="w-5 h-5 text-amber-400" />,
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prevIndex) => (prevIndex + 1) % banners.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prevIndex) => (prevIndex - 1 + banners.length) % banners.length);
  };

  const handleAction = (banner: PromoOffer) => {
    if (banner.categoryFilter) {
      onSelectCategory(banner.categoryFilter);
      triggerToast(`Switched filter to ${banner.categoryFilter}!`, "success");
    }
    if (banner.searchFilter !== undefined) {
      onSetSearchQuery(banner.searchFilter);
    }
  };

  const handleCopyCode = (e: React.MouseEvent, code: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    triggerToast(`Promo code '${code}' copied to clipboard!`, "success");
    setTimeout(() => setCopiedCode(null), 3000);
  };

  const activeBanner = banners[currentIndex];

  return (
    <div id="promotional-banners-section" className="relative group w-full overflow-hidden rounded-2xl bg-gradient-to-r shadow-lg mb-8 border border-neutral-100">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeBanner.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className={`w-full bg-gradient-to-r ${activeBanner.gradient} text-white p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative min-h-[160px]`}
        >
          {/* Decorative subtle background pattern */}
          <div className="absolute right-0 top-0 w-1/3 h-full opacity-10 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white to-transparent pointer-events-none" />

          {/* Banner content */}
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm text-white text-[10px] sm:text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-full border border-white/10">
                {activeBanner.icon}
                {activeBanner.badge}
              </span>
              <span className="flex items-center gap-1 text-[10px] sm:text-xs text-white/80 font-mono bg-black/15 px-2.5 py-1 rounded-full">
                <Clock className="w-3 h-3 text-white/70 animate-pulse" />
                {activeBanner.expiryText}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
              {activeBanner.title}
            </h3>
            <p className="text-xs sm:text-sm text-white/90 max-w-2xl leading-relaxed">
              {activeBanner.description}
            </p>
          </div>

          {/* CTA & Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full md:w-auto">
            {activeBanner.code && (
              <button
                type="button"
                onClick={(e) => handleCopyCode(e, activeBanner.code!)}
                className="cursor-pointer flex items-center justify-between gap-2.5 border border-white/30 hover:border-white/60 bg-white/10 backdrop-blur-sm hover:bg-white/15 transition-all rounded-xl py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-white"
              >
                <span>
                  CODE: <code className="font-mono text-amber-200 text-sm select-all ml-1 bg-black/20 px-1.5 py-0.5 rounded">{activeBanner.code}</code>
                </span>
                {copiedCode === activeBanner.code ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-white/70 shrink-0" />
                )}
              </button>
            )}

            <button
              onClick={() => handleAction(activeBanner)}
              className="cursor-pointer bg-white text-neutral-900 hover:bg-neutral-100 hover:shadow-md transition-all font-bold text-xs sm:text-sm px-5 py-3 rounded-xl tracking-wider uppercase text-center shrink-0"
            >
              {activeBanner.buttonText}
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Manual Navigator Arrows */}
      <button
        type="button"
        onClick={handlePrev}
        className="cursor-pointer absolute left-2 top-1/2 -translate-y-1/2 bg-black/25 hover:bg-black/50 hover:scale-105 transition-all text-white p-1.5 rounded-full border border-white/10 opacity-0 group-hover:opacity-100 z-10"
        aria-label="Previous Offer"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={handleNext}
        className="cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 bg-black/25 hover:bg-black/50 hover:scale-105 transition-all text-white p-1.5 rounded-full border border-white/10 opacity-0 group-hover:opacity-100 z-10"
        aria-label="Next Offer"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Progress Dots indicators */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
        {banners.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`cursor-pointer h-1.5 rounded-full transition-all duration-300 ${
              idx === currentIndex ? "w-6 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
