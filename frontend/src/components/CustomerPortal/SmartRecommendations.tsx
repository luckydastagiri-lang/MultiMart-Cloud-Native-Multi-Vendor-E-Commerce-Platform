import React from "react";
import { Sparkles } from "lucide-react";
import { Product } from "../../types";

interface SmartRecommendationsProps {
  recommendations: {
    similar: Product[];
    trending: Product[];
    mostPurchased: Product[];
  };
  onViewProductDetails: (product: Product) => void;
}

export const SmartRecommendations: React.FC<SmartRecommendationsProps> = ({
  recommendations,
  onViewProductDetails,
}) => {
  return (
    <div id="bonus-rec-shelves" className="bg-white border border-neutral-150 rounded-2xl p-6 shadow-sm space-y-8">
      <div className="flex items-center gap-2 border-b border-neutral-100 pb-3 mb-1">
        <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
        <div>
          <h3 className="font-bold text-neutral-950 text-base font-sans">Smart Recommendation System</h3>
          <p className="text-xs text-neutral-400 font-sans">Algorithmic suggestions computed live from ratings and transaction counts.</p>
        </div>
      </div>

      {/* Shelf 1: Trending Products */}
      <div>
        <h4 className="text-xs uppercase font-bold text-neutral-600 tracking-wider mb-3 flex items-center justify-between font-sans">
          <span>🔥 Trending Products</span>
          <span className="text-[9px] font-mono text-neutral-400 lowercase">highest review ratings</span>
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          {recommendations.trending ? recommendations.trending.map((rec) => (
            <div 
              key={`trend-${rec.id}`} 
              onClick={() => onViewProductDetails(rec)}
              className="bg-neutral-50 hover:bg-neutral-100 rounded-lg p-2.5 cursor-pointer flex flex-col group transition-all border border-neutral-100"
            >
              <div className="w-full h-20 bg-neutral-200 rounded overflow-hidden mb-2 relative">
                <img src={rec.imageUrl} alt={rec.title} className="w-full h-full object-cover" />
              </div>
              <h5 className="font-bold text-xs text-neutral-900 truncate group-hover:text-blue-600 font-sans">{rec.title}</h5>
              <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-neutral-100/50 font-mono">
                <span className="text-xs font-bold font-mono">₹{rec.price.toLocaleString('en-IN')}</span>
                <span className="text-[10px] bg-amber-100 text-amber-850 px-1 rounded flex items-center font-bold">★ {rec.ratingValue}</span>
              </div>
            </div>
          )) : <p className="text-xs text-neutral-400">No suggestions available</p>}
        </div>
      </div>

      {/* Shelf 2: Most Purchased Products */}
      <div>
        <h4 className="text-xs uppercase font-bold text-neutral-600 tracking-wider mb-3 flex items-center justify-between font-sans">
          <span>📦 Most Purchased Items</span>
          <span className="text-[9px] font-mono text-neutral-400 lowercase">sales order frequency</span>
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          {recommendations.mostPurchased ? recommendations.mostPurchased.map((rec) => (
            <div 
              key={`purch-${rec.id}`} 
              onClick={() => onViewProductDetails(rec)}
              className="bg-neutral-50 hover:bg-neutral-100 rounded-lg p-2.5 cursor-pointer flex flex-col group transition-all border border-neutral-100"
            >
              <div className="w-full h-20 bg-neutral-200 rounded overflow-hidden mb-2 relative">
                <img src={rec.imageUrl} alt={rec.title} className="w-full h-full object-cover" />
              </div>
              <h5 className="font-bold text-xs text-neutral-900 truncate group-hover:text-blue-600 font-sans">{rec.title}</h5>
              <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-neutral-100/50">
                <span className="text-xs font-mono font-bold">₹{rec.price.toLocaleString('en-IN')}</span>
                <span className="text-[9px] text-emerald-600 uppercase font-mono font-bold">Popular</span>
              </div>
            </div>
          )) : <p className="text-xs text-neutral-400">No suggestions available</p>}
        </div>
      </div>
    </div>
  );
};
