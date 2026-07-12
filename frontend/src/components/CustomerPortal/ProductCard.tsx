import React from "react";
import { Heart, Star, Store, Percent, CreditCard, Sparkles, RefreshCw, Plus } from "lucide-react";
import { Product } from "../../types";

interface ProductCardProps {
  product: Product;
  isFavorited: boolean;
  globalDiscountRate: number;
  aiPricingData: Record<string, {
    amazonPrice: number;
    flipkartPrice: number;
    amazonOffers: string[];
    flipkartOffers: string[];
    aiCardRecommendations: string;
    dealSummaryText: string;
  }>;
  aiLoadingProductId: string | null;
  onFetchAiPricing: (productId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onViewProductDetails: (product: Product) => void;
  onAddToCart: (productId: string, quantity?: number) => void;
  onBuyNow: (productId: string, quantity?: number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isFavorited,
  globalDiscountRate,
  aiPricingData,
  aiLoadingProductId,
  onFetchAiPricing,
  onToggleWishlist,
  onViewProductDetails,
  onAddToCart,
  onBuyNow,
}) => {
  return (
    <div 
      id={`prod-card-${product.id}`}
      className="bg-white border border-neutral-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col group relative"
    >
      {/* Favorite button */}
      <button
        onClick={() => onToggleWishlist(product.id)}
        className="cursor-pointer absolute top-3.5 right-3.5 z-10 bg-white/90 backdrop-blur hover:bg-white p-2 rounded-full border border-neutral-100 hover:scale-105 active:scale-95 transition-all text-neutral-600 shadow-sm"
      >
        <Heart className={`w-3.5 h-3.5 ${isFavorited ? "fill-red-500 text-red-500" : "text-neutral-400 font-bold"}`} />
      </button>

      {/* Product Image */}
      <div 
        onClick={() => onViewProductDetails(product)}
        className="w-full h-40 bg-neutral-50 rounded-xl overflow-hidden mb-3.5 relative cursor-pointer"
      >
        <img
          src={product.imageUrl}
          alt={product.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
        />
        {product.stock === 0 ? (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="bg-red-600 text-white font-semibold text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-md">
              SOLD OUT
            </span>
          </div>
        ) : product.stock < 10 ? (
          <div className="absolute bottom-2 left-2">
            <span className="bg-amber-500 text-black font-mono font-bold text-[8px] uppercase px-1.5 py-0.5 rounded shadow">
              Low Stock ({product.stock})
            </span>
          </div>
        ) : null}
      </div>

      {/* Details Metadata */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-mono uppercase text-blue-600 tracking-wider font-semibold">
            {product.category}
          </span>
          {product.ratingValue > 0 && (
            <div className="flex items-center gap-0.5 text-xs font-semibold text-neutral-800">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              <span>{product.ratingValue}</span>
            </div>
          )}
        </div>

        <h4 
          onClick={() => onViewProductDetails(product)}
          className="font-bold text-neutral-900 group-hover:text-blue-600 cursor-pointer transition-colors text-sm line-clamp-1 font-sans"
        >
          {product.title}
        </h4>

        <p className="text-xs text-neutral-400 mt-1 line-clamp-2 min-h-[2rem] font-sans">
          {product.description}
        </p>

        {/* Store Name tag */}
        <div className="mt-2.5 mb-2 bg-neutral-100 rounded-md py-1 px-2 flex items-center gap-1.5 text-[10px] font-mono text-neutral-500 w-fit">
          <Store className="w-3 h-3 text-amber-500" />
          <span>Store: {product.storeName}</span>
        </div>

        {/* Visual eCommerce Price Comparison Benchmarking */}
        <div className="mb-3 bg-neutral-50 rounded-xl p-2 md:p-2.5 border border-dashed border-neutral-300">
          <div className="text-[9px] uppercase tracking-wider font-extrabold text-neutral-400 block mb-1.5 font-mono text-left flex items-center justify-between">
            <span>Brand Price Index Benchmarking</span>
            <span className="bg-amber-100 text-amber-850 px-1 py-0.2 rounded text-[7px] font-sans font-extrabold flex items-center gap-0.5 animate-pulse">
              ✦ Gemini Live
            </span>
          </div>

          {aiPricingData[product.id] ? (
            <div className="space-y-2 mt-2">
              {/* Competing prices display */}
              <div className="grid grid-cols-3 gap-1 text-[10px] font-mono font-medium text-neutral-500">
                <div className="bg-white rounded p-1 text-center border border-neutral-100">
                  <span className="block text-[8px] text-orange-600 font-extrabold font-mono">AMAZON</span>
                  <span className="line-through text-neutral-450">₹{aiPricingData[product.id].amazonPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="bg-white rounded p-1 text-center border border-neutral-100">
                  <span className="block text-[8px] text-blue-600 font-extrabold font-mono">FLIPKART</span>
                  <span className="line-through text-neutral-450">₹{aiPricingData[product.id].flipkartPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="bg-emerald-50 text-emerald-800 rounded p-1 text-center font-bold border border-emerald-200">
                  <span className="block text-[8px] text-emerald-700 font-extrabold font-mono">OUR PRICE</span>
                  {globalDiscountRate > 0 ? (
                    <div className="flex flex-col items-center leading-none">
                      <span className="line-through text-neutral-400 text-[8px]">₹{product.price.toLocaleString('en-IN')}</span>
                      <span className="text-emerald-950 font-black">₹{Math.round(product.price * (1 - globalDiscountRate/100)).toLocaleString('en-IN')}</span>
                    </div>
                  ) : (
                    <span className="text-emerald-950 font-bold">₹{product.price.toLocaleString('en-IN')}</span>
                  )}
                </div>
              </div>

              {/* Bank Cards and Credit Card Offers Summary */}
              <div className="bg-white rounded-lg p-1.5 border border-neutral-150 text-[9px] space-y-1 text-neutral-600 text-left">
                <div className="font-bold text-[8px] uppercase text-neutral-500 tracking-wider flex items-center gap-1 mb-1 border-b border-neutral-100 pb-0.5">
                  <CreditCard className="w-2.5 h-2.5 text-blue-600" />
                  AI-Indexed Bank Offers
                </div>
                
                {aiPricingData[product.id].amazonOffers && aiPricingData[product.id].amazonOffers.length > 0 ? (
                  <div className="space-y-0.5">
                    <span className="font-extrabold text-[8px] text-orange-600 block">Amazon Offers:</span>
                    <p className="leading-tight scale-100 text-neutral-600 font-sans">{aiPricingData[product.id].amazonOffers[0]}</p>
                  </div>
                ) : null}

                {aiPricingData[product.id].flipkartOffers && aiPricingData[product.id].flipkartOffers.length > 0 ? (
                  <div className="space-y-0.5 border-t border-dotted border-neutral-100 pt-1 mt-1 font-sans">
                     <span className="font-extrabold text-[8px] text-blue-600 block font-sans">Flipkart Offers:</span>
                     <p className="leading-tight scale-100 text-neutral-600 font-sans">{aiPricingData[product.id].flipkartOffers[0]}</p>
                  </div>
                ) : null}
              </div>

              {/* Optimal savings callout */}
              <div className="text-[8px] text-emerald-700 font-extrabold text-center flex items-center justify-center gap-0.5 bg-emerald-50 py-1 rounded leading-tight border border-emerald-100 font-mono">
                <Sparkles className="w-2.5 h-2.5 text-emerald-500 animate-pulse" />
                <span>Save up to ₹{(aiPricingData[product.id].amazonPrice - product.price).toLocaleString('en-IN')} with our direct regional rates!</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2 mt-2">
              {/* Standard estimates */}
              <div className="grid grid-cols-3 gap-1 text-[10px] font-mono font-medium text-neutral-500">
                <div className="bg-neutral-100 rounded p-1 text-center">
                  <span className="block text-[8px] text-orange-600 font-extrabold font-mono">AMAZON (EST)</span>
                  <span>₹{Math.round(product.price * 1.15).toLocaleString('en-IN')}</span>
                </div>
                <div className="bg-neutral-100 rounded p-1 text-center">
                  <span className="block text-[8px] text-blue-600 font-extrabold font-mono font-sans">FLIPKART (EST)</span>
                  <span>₹{Math.round(product.price * 1.08).toLocaleString('en-IN')}</span>
                </div>
                <div className="bg-emerald-50 text-emerald-800 rounded p-1 text-center font-bold border border-emerald-200/50">
                  <span className="block text-[8px] text-emerald-700 font-extrabold font-mono">OUR PRICE</span>
                  {globalDiscountRate > 0 ? (
                    <div className="flex flex-col items-center leading-none">
                      <span className="line-through text-neutral-400 text-[8px]">₹{product.price.toLocaleString('en-IN')}</span>
                      <span className="text-emerald-950 font-black">₹{Math.round(product.price * (1 - globalDiscountRate/100)).toLocaleString('en-IN')}</span>
                    </div>
                  ) : (
                    <span>₹{product.price.toLocaleString('en-IN')}</span>
                  )}
                </div>
              </div>

              {/* Action click to load exact prices */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onFetchAiPricing(product.id);
                }}
                disabled={aiLoadingProductId === product.id}
                className="cursor-pointer font-sans w-full py-1 bg-gradient-to-r from-blue-600 to-indigo-650 hover:from-blue-700 hover:to-indigo-750 text-white rounded-lg text-[9px] font-extrabold flex items-center justify-center gap-1 transition-all active:scale-98 disabled:opacity-75 disabled:cursor-not-allowed animate-pulse"
              >
                {aiLoadingProductId === product.id ? (
                  <>
                    <RefreshCw className="w-2.5 h-2.5 animate-spin text-white" />
                    <span>AI loading bank offers...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-2.5 h-2.5 text-amber-250 animate-pulse" />
                    <span>Ask AI: Real Prices & Bank Offers</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Price / Add row */}
        <div className="mt-auto pt-3 border-t border-neutral-100 flex items-center justify-between">
          {globalDiscountRate > 0 ? (
            <div className="flex flex-col items-start leading-none">
              <div className="flex items-center gap-1 mb-0.5">
                <span className="text-[10px] line-through text-neutral-400 font-mono">₹{product.price.toLocaleString('en-IN')}</span>
                <span className="bg-emerald-100 text-emerald-850 text-[8px] font-sans font-bold px-1 rounded-sm">-{globalDiscountRate}% Off</span>
              </div>
              <span className="text-base font-black font-mono text-emerald-700">
                ₹{Math.round(product.price * (1 - globalDiscountRate / 100)).toLocaleString('en-IN')}
              </span>
            </div>
          ) : (
            <span className="text-lg font-bold font-mono text-neutral-900">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
          )}

          {product.stock > 0 ? (
            <div className="flex gap-1.5 shrink-0">
              <button
                onClick={() => onAddToCart(product.id, 1)}
                className="cursor-pointer bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-[10px] font-bold tracking-tight uppercase px-2.5 py-1.5 rounded-xl transition-all hover:scale-102 active:scale-98 border border-neutral-200 inline-flex items-center gap-0.5 font-sans"
                title="Add to Shopping Cart"
              >
                <Plus className="w-3 h-3" />
                Cart
              </button>
              <button
                onClick={() => onBuyNow(product.id, 1)}
                className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold tracking-tight uppercase px-3 py-1.5 rounded-xl transition-all hover:scale-102 active:scale-98 shadow-xs inline-flex items-center gap-1 font-sans"
              >
                <CreditCard className="w-3 h-3" />
                Buy Now
              </button>
            </div>
          ) : (
            <button
              disabled
              className="bg-neutral-100 text-neutral-400 text-[10px] font-semibold tracking-wider uppercase px-3 py-1.5 rounded-lg cursor-not-allowed font-sans"
            >
              Unavailable
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
