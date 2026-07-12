import React, { useState } from "react";
import { Star, RotateCcw, CreditCard, Sparkles, Percent, Plus, RefreshCw, ShoppingBag, LogIn, Key } from "lucide-react";
import { Product, Review } from "../../types";

interface ProductDetailsModalProps {
  product: Product & { reviews?: Review[] };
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
  onClose: () => void;
  onAddToCart: (productId: string, quantity?: number, selectedSize?: string, selectedColor?: string) => void;
  onBuyNow: (productId: string, quantity?: number, selectedSize?: string, selectedColor?: string) => void;
  reviewRating: number;
  setReviewRating: (rating: number) => void;
  reviewComment: string;
  setReviewComment: (comment: string) => void;
  onPostReview: (e: React.FormEvent) => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  globalDiscountRate,
  aiPricingData,
  aiLoadingProductId,
  onFetchAiPricing,
  onClose,
  onAddToCart,
  onBuyNow,
  reviewRating,
  setReviewRating,
  reviewComment,
  setReviewComment,
  onPostReview,
}) => {
  const origSizes = product.variants ? Array.from(new Set(product.variants.map(v => v.size).filter(Boolean))) : [];
  const directSizes = product.sizes || [];
  const uniqueSizes = Array.from(new Set([...origSizes, ...directSizes]));
  const uniqueColors = product.variants ? Array.from(new Set(product.variants.map(v => v.color).filter(Boolean))) : [];

  const [selectedSize, setSelectedSize] = useState<string>(uniqueSizes[0] || "");
  const [selectedColor, setSelectedColor] = useState<string>(uniqueColors[0] || "");

  const allImages = Array.from(new Set([product.imageUrl, ...(product.images || [])])).filter(Boolean);
  const [activeImage, setActiveImage] = useState<string>(allImages[0] || product.imageUrl);

  const selectedVariant = product.variants?.find(v => 
    (!selectedSize || v.size === selectedSize) && 
    (!selectedColor || v.color === selectedColor)
  );

  const displayedPrice = selectedVariant?.price || product.price;
  const displayedStock = selectedVariant ? selectedVariant.stock : product.stock;
  return (
    <div id="product-detail-modal" className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative border border-neutral-100 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-neutral-100">
        
        {/* Left Frame: Image & Description */}
        <div className="md:w-1/2 p-6 flex flex-col justify-between">
          <div>
            <button
              onClick={onClose}
              className="cursor-pointer bg-neutral-100 hover:bg-neutral-200 text-neutral-800 p-2 rounded-full absolute top-4 left-4 z-10 transition-colors"
              title="Close Modal"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <div className="w-full h-72 bg-neutral-50 rounded-xl overflow-hidden mb-3 mt-6 border border-neutral-150 relative group">
              <img src={activeImage} alt={product.title} className="w-full h-full object-cover transition-all duration-300 group-hover:scale-105" />
            </div>

            {/* Multiple Images Thumbnail Gallery */}
            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-thin">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`cursor-pointer w-14 h-14 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                      activeImage === img 
                        ? "border-blue-600 ring-2 ring-blue-600/10 scale-95" 
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <img src={img} alt={`${product.title} view ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <span className="text-xs uppercase font-mono tracking-wider font-semibold text-blue-600">
              {product.category}
            </span>
            <h3 className="font-bold text-neutral-900 text-xl tracking-tight mt-1 font-sans">
              {product.title}
            </h3>

            <div className="flex items-center gap-2 mt-2 font-sans">
              <div className="bg-amber-100 text-amber-850 px-2 py-0.5 rounded text-xs font-mono font-bold flex items-center gap-0.5">
                ★ {product.ratingValue > 0 ? product.ratingValue : "No ratings"}
              </div>
              <span className="text-xs text-neutral-450">
                ({product.ratingCount} Customer reviews)
              </span>
            </div>

            <p className="text-sm text-neutral-500 mt-4 leading-relaxed font-sans">
              {product.description}
            </p>

            {/* VARIANT/SIZE CHOOSERS: SIZES & COLORS AND DYNAMIC SPECIFICATIONS */}
            {((product.variants && product.variants.length > 0) || (uniqueSizes.length > 0)) && (
              <div className="mt-5 space-y-4 border-t border-b border-dashed border-neutral-150 py-4 text-left">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-widest text-neutral-800 font-mono">
                    Product Specifications Configuration
                  </h4>
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-mono font-bold uppercase select-none">
                    Interactive Settings
                  </span>
                </div>

                {/* SIZES / WEIGHTS SELECTION */}
                {uniqueSizes.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-mono">
                      Select Size / Measurement Pack (clothing/footwear/grocery)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {uniqueSizes.map(size => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`cursor-pointer px-3 py-1 bg-white hover:bg-neutral-50 rounded-lg text-xs font-mono font-bold tracking-tight uppercase border transition-all ${
                            selectedSize === size
                              ? "bg-neutral-900 border-neutral-900 text-white! ring-2 ring-neutral-900/10 shadow-sm scale-102"
                              : "border-neutral-200 text-neutral-600"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* COLORS SELECTION */}
                {uniqueColors.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-mono">
                      Select Color Variation Option
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {uniqueColors.map(color => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={`cursor-pointer px-3 py-1 bg-white hover:bg-neutral-50 rounded-lg text-xs font-sans font-bold border transition-all ${
                            selectedColor === color
                              ? "bg-neutral-900 border-neutral-900 text-white! ring-2 ring-indigo-500/10 shadow-sm scale-102"
                              : "border-neutral-200 text-neutral-600"
                          }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* LIVE VARIANT AVAILABILITY CHECKS */}
                <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-150 flex items-center justify-between text-xs select-none">
                  <div>
                    <span className="block text-[8px] font-bold text-neutral-400 font-mono uppercase tracking-widest leading-none mb-1">Configuration selection</span>
                    <span className="font-bold text-neutral-800 font-sans">
                      {selectedColor ? `${selectedColor} / ` : ""}{selectedSize || "Standard Edition"}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[8px] font-bold text-neutral-400 font-mono uppercase tracking-widest leading-none mb-1">Inventory status</span>
                    {displayedStock > 0 ? (
                      <span className="font-extrabold text-emerald-600 font-mono">
                        ✓ {displayedStock} remaining
                      </span>
                    ) : (
                      <span className="font-extrabold text-rose-600 font-mono">
                        ✗ Unavailable / Out of stock
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Gemini AI Smart Price-Guard Detailed section */}
            <div className="mt-5 p-4 bg-gradient-to-br from-neutral-50 to-neutral-100 rounded-xl border border-neutral-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5 text-left">
                  <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800 font-mono">
                    Gemini AI Price-Guard Comparison
                  </h4>
                </div>
                {aiPricingData[product.id] && (
                  <button
                    onClick={() => onFetchAiPricing(product.id)}
                    className="cursor-pointer text-[10px] text-blue-600 font-bold hover:underline font-sans flex items-center gap-1 bg-none border-none p-0"
                    disabled={aiLoadingProductId === product.id}
                  >
                    <RefreshCw className={`w-2.5 h-2.5 ${aiLoadingProductId === product.id ? 'animate-spin' : ''}`} />
                    <span>Re-compare live</span>
                  </button>
                )}
              </div>

              {aiPricingData[product.id] ? (
                <div className="space-y-3.5 text-xs text-neutral-600 text-left">
                  {/* Interactive Price Comparison Table */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-white p-2.5 rounded-lg border border-neutral-200 text-center">
                      <span className="block text-[9px] uppercase font-bold text-orange-600 font-mono">Amazon India</span>
                      <span className="text-sm font-bold font-mono text-neutral-400 line-through">₹{aiPricingData[product.id].amazonPrice.toLocaleString('en-IN')}</span>
                      <span className="block text-[8px] text-neutral-400 mt-0.5 font-sans">Competitive Listing</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-neutral-200 text-center">
                      <span className="block text-[9px] uppercase font-bold text-blue-600 font-mono">Flipkart</span>
                      <span className="text-sm font-bold font-mono text-neutral-400 line-through">₹{aiPricingData[product.id].flipkartPrice.toLocaleString('en-IN')}</span>
                      <span className="block text-[8px] text-neutral-400 mt-0.5 font-sans">Standard Delivery</span>
                    </div>
                    <div className="bg-emerald-50 p-2.5 rounded-lg border border-emerald-200 text-center ring-2 ring-emerald-500/10">
                      <span className="block text-[9px] uppercase font-black text-emerald-700 font-mono">MultiMart Price</span>
                      {globalDiscountRate > 0 ? (
                        <div className="flex flex-col items-center leading-none mt-0.5">
                          <span className="line-through text-neutral-400 text-[10px]">₹{product.price.toLocaleString('en-IN')}</span>
                          <span className="text-sm font-black font-mono text-emerald-900">₹{Math.round(product.price * (1 - globalDiscountRate/100)).toLocaleString('en-IN')}</span>
                        </div>
                      ) : (
                        <span className="text-sm font-black font-mono text-emerald-900 leading-none">₹{product.price.toLocaleString('en-IN')}</span>
                      )}
                      <span className="block text-[8px] text-emerald-600 font-semibold mt-1 font-sans">Direct Cheap!</span>
                    </div>
                  </div>

                  {/* Bank & credit card offers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    {/* Amazon offers details */}
                    <div className="bg-white p-3 rounded-lg border border-neutral-150">
                      <div className="flex items-center gap-1 mb-2">
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
                        <span className="font-extrabold text-[10px] text-neutral-700 uppercase tracking-wider font-mono">Amazon active discounts</span>
                      </div>
                      <ul className="space-y-1.5">
                        {aiPricingData[product.id].amazonOffers && aiPricingData[product.id].amazonOffers.map((off, index) => (
                          <li key={index} className="flex items-start gap-1.5 text-[10px] text-neutral-600 leading-tight">
                            <Percent className="w-3 h-3 text-orange-500 shrink-0 mt-0.5" />
                            <span className="font-sans">{off}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Flipkart offers details */}
                    <div className="bg-white p-3 rounded-lg border border-neutral-150">
                      <div className="flex items-center gap-1 mb-2">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                        <span className="font-extrabold text-[10px] text-neutral-700 uppercase tracking-wider font-mono">Flipkart active discounts</span>
                      </div>
                      <ul className="space-y-1.5">
                        {aiPricingData[product.id].flipkartOffers && aiPricingData[product.id].flipkartOffers.map((off, index) => (
                          <li key={index} className="flex items-start gap-1.5 text-[10px] text-neutral-600 leading-tight">
                            <Percent className="w-3 h-3 text-blue-500 shrink-0 mt-0.5" />
                            <span className="font-sans">{off}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Optimal AI card advice */}
                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-150 text-neutral-700">
                    <div className="flex items-center gap-1.5 mb-1 text-blue-800 font-extrabold">
                      <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                      <span className="text-[10px] uppercase font-mono tracking-wider font-extrabold">AI Optimal Card Combination Guide</span>
                    </div>
                    <p className="text-xs font-sans text-neutral-700 leading-snug">{aiPricingData[product.id].aiCardRecommendations}</p>
                  </div>

                  {/* Direct Vendor savings text */}
                  <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-150 text-emerald-800 leading-snug">
                    <span className="font-extrabold text-[9px] uppercase tracking-wider block font-mono text-emerald-700 mb-0.5">Value Benchmarking Analysis</span>
                    <p className="text-xs font-sans font-medium text-emerald-950 leading-relaxed">{aiPricingData[product.id].dealSummaryText}</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6 text-neutral-700">
                  <p className="text-xs text-neutral-500 mb-3 font-sans">Load live matched Indian marketplace index prices, ongoing promo campaigns, and active Credit Card & bank cashback offers via Gemini AI.</p>
                  <button
                    onClick={() => onFetchAiPricing(product.id)}
                    disabled={aiLoadingProductId === product.id}
                    className="cursor-pointer bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-sm active:scale-98 disabled:opacity-75"
                  >
                    {aiLoadingProductId === product.id ? (
                      <span className="flex items-center gap-1.5 justify-center font-sans">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Analyzing retail indices with Gemini...</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 justify-center font-sans">
                        <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
                        <span>Compare Exact Prices & bank card offers</span>
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Action purchase checkout box */}
          <div className="border-t border-neutral-100 pt-5 mt-6 flex items-center justify-between text-left">
            <div>
              <span className="text-[10px] text-neutral-400 block font-mono">RETAIL PRICE</span>
              {globalDiscountRate > 0 ? (
                <div className="flex flex-col items-start leading-none mt-1">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-xs line-through text-neutral-400 font-mono">₹{displayedPrice.toLocaleString('en-IN')}</span>
                    <span className="bg-emerald-100 text-emerald-800 text-[9px] font-black px-1.5 py-0.2 rounded-sm">-{globalDiscountRate}% Off</span>
                  </div>
                  <span className="text-2xl font-black font-mono text-emerald-700">₹{Math.round(displayedPrice * (1 - globalDiscountRate/100)).toLocaleString('en-IN')}</span>
                </div>
              ) : (
                <span className="text-2xl font-bold font-mono text-blue-700">₹{displayedPrice.toLocaleString('en-IN')}</span>
              )}
            </div>

             <div className="flex items-center gap-2">
               {displayedStock > 0 ? (
                 <>
                   <button
                     onClick={() => {
                       onAddToCart(product.id, 1, selectedSize, selectedColor);
                       onClose();
                     }}
                     className="cursor-pointer bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl border border-neutral-250 transition-all hover:scale-102 active:scale-98"
                   >
                     Add to Cart
                   </button>
                   <button
                     onClick={() => {
                       onBuyNow(product.id, 1, selectedSize, selectedColor);
                       onClose();
                     }}
                     className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl shadow-md transition-all hover:scale-102 active:scale-98 flex items-center gap-1.5"
                   >
                     <CreditCard className="w-4 h-4" />
                     Buy Now
                   </button>
                 </>
               ) : (
                 <span className="bg-red-50 text-red-700 px-3 py-1 rounded text-xs font-semibold">
                   Out of stock
                 </span>
               )}
             </div>
          </div>
        </div>

        {/* Right Frame: Reviews & Interactive Feedback form */}
        <div className="md:w-1/2 p-6 bg-neutral-50 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-4 font-sans">
              <h4 className="font-bold text-neutral-900 text-sm uppercase tracking-wider">
                Customer Experience feedback
              </h4>
              <button 
                onClick={onClose}
                className="cursor-pointer text-xs font-semibold text-neutral-400 hover:text-neutral-950 font-mono"
              >
                DISMISS
              </button>
            </div>

            {/* Reviews Stream */}
            <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
              {!product.reviews || product.reviews.length === 0 ? (
                <div className="text-center py-8 text-neutral-400 font-sans">
                  <Star className="w-8 h-8 text-neutral-200 mx-auto mb-2" />
                  <p className="text-xs">No reviews submitted yet.</p>
                  <p className="text-[10px] text-neutral-400 mt-0.5">Be the first to provide feedback below!</p>
                </div>
              ) : (
                product.reviews.map((rev) => (
                  <div key={rev.id} className="bg-white p-3 rounded-xl border border-neutral-100 shadow-xs">
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="text-xs font-semibold text-neutral-900">{rev.userName}</span>
                      <span className="text-[10px] text-neutral-450 font-mono">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 mb-1 text-amber-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-3 h-3 ${i < rev.rating ? "fill-current text-amber-500" : "text-neutral-200"}`} 
                        />
                      ))}
                    </div>
                    <p className="text-xs text-neutral-600 italic leading-normal font-sans">
                      "{rev.comment}"
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Submit a review form */}
          <div className="border-t border-neutral-200 pt-4 mt-4">
            <h5 className="text-xs uppercase font-bold text-neutral-800 tracking-wider mb-2 flex items-center gap-1 font-sans">
              <Plus className="w-3.5 h-3.5 text-blue-600" />
              Leave your Rating Review
            </h5>

            <form onSubmit={onPostReview} className="space-y-3">
              <div className="flex items-center gap-4 font-sans">
                <span className="text-xs font-semibold text-neutral-500">Rating Stars:</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="cursor-pointer text-amber-500 focus:outline-none"
                    >
                      <Star className={`w-5 h-5 ${star <= reviewRating ? "fill-amber-500" : "text-neutral-300"}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <textarea
                  required
                  placeholder="Comment on product quality, shipping experience, multi-vendor responses etc... "
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full bg-white border border-neutral-200 rounded-lg p-2 text-xs focus:outline-none focus:border-blue-500 transition-all text-neutral-800 font-sans"
                />
              </div>

              <button
                type="submit"
                className="cursor-pointer bg-neutral-900 hover:bg-neutral-850 text-white text-[10px] font-bold uppercase py-1.5 px-3.5 rounded shadow-sm hover:scale-102 transition-transform"
              >
                Submit Recalculated Review
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};
