import React from "react";
import { ShoppingCart, Trash2, Check } from "lucide-react";
import { Cart } from "../../types";

interface CartSidebarProps {
  cart: Cart | null;
  globalDiscountRate: number;
  cartSubtotal: number;
  cartShipping: number;
  cartTotal: number;
  onRemoveFromCart: (productId: string, selectedSize?: string, selectedColor?: string) => void;
  onPlaceOrder: () => void;
}

export const CartSidebar: React.FC<CartSidebarProps> = ({
  cart,
  globalDiscountRate,
  cartSubtotal,
  cartShipping,
  cartTotal,
  onRemoveFromCart,
  onPlaceOrder,
}) => {
  return (
    <div id="shopping-cart-sidebar" className="bg-white border border-neutral-100 rounded-2xl p-5 shadow-sm sticky top-24">
      <h3 className="font-bold text-neutral-950 flex items-center gap-2 pb-4 border-b border-neutral-100 mb-5">
        <ShoppingCart className="w-4 h-4 text-blue-600" />
        Shopping Checkout Cart
        {cart && cart.items.length > 0 && (
          <span className="bg-blue-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold ml-auto">
            {cart.items.reduce((sum, it) => sum + it.quantity, 0)}
          </span>
        )}
      </h3>

      {/* Cart Items list */}
      {!cart || cart.items.length === 0 ? (
        <div className="py-14 text-center">
          <ShoppingCart className="w-10 h-10 text-neutral-200 mx-auto mb-2" />
          <p className="text-sm text-neutral-500 font-semibold font-sans">Your shelf is empty</p>
          <p className="text-[11px] text-neutral-400 mt-0.5 max-w-[12rem] mx-auto font-sans">
            Choose gear and tap 'Add to Cart' to start compiling order checkout.
          </p>
        </div>
      ) : (
        <div className="space-y-4 text-left">
          <div className="max-h-[300px] overflow-y-auto space-y-3 pr-1">
            {cart.items.map((item) => (
              <div key={`${item.productId}-${item.selectedSize || "default"}-${item.selectedColor || "default"}`} className="flex gap-2.5 pb-3 border-b border-neutral-100 items-start">
                <img 
                  src={item.imageUrl} 
                  alt={item.title} 
                  className="w-10 h-10 rounded-lg object-cover bg-neutral-100 shrink-0" 
                />
                <div className="flex-1 min-w-0 text-left">
                  <h5 className="text-xs font-semibold text-neutral-900 truncate font-sans">{item.title}</h5>
                  {item.selectedSize || item.selectedColor ? (
                    <div className="flex flex-wrap gap-1.5 mt-1 text-[8.5px] font-bold font-mono">
                      {item.selectedSize && (
                        <span className="bg-neutral-100 text-neutral-600 px-1 py-0.5 rounded-sm uppercase">ST: {item.selectedSize}</span>
                      )}
                      {item.selectedColor && (
                        <span className="bg-indigo-50 text-indigo-700 px-1 py-0.5 rounded-sm uppercase">CL: {item.selectedColor}</span>
                      )}
                    </div>
                  ) : null}
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    {globalDiscountRate > 0 ? (
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-emerald-700">₹{Math.round(item.price * (1 - globalDiscountRate/100)).toLocaleString('en-IN')}</span>
                        <span className="text-[9px] line-through text-neutral-450">₹{item.price.toLocaleString('en-IN')}</span>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-neutral-850">₹{item.price.toLocaleString('en-IN')}</span>
                    )}
                    <span className="text-[10px] text-neutral-400 font-mono">x{item.quantity}</span>
                  </div>
                </div>
                <button
                  onClick={() => onRemoveFromCart(item.productId, item.selectedSize, item.selectedColor)}
                  className="cursor-pointer text-neutral-400 hover:text-red-500 p-1 rounded-md hover:bg-neutral-50 transition-colors shrink-0"
                  title="Remove item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Calculations Pricing summary */}
          <div className="space-y-2.5 bg-neutral-50 rounded-xl p-3 border border-neutral-150 text-xs mt-4">
            <div className="flex justify-between text-neutral-500 font-sans">
              <span>Subtotal:</span>
              <span className="font-mono text-neutral-900">₹{cartSubtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-neutral-500 font-sans">
              <span>Priority Transit:</span>
              <span className="font-mono text-neutral-900">
                {cartShipping === 0 ? "FREE" : `₹${cartShipping.toLocaleString('en-IN')}`}
              </span>
            </div>
            {cartSubtotal < 12000 && (
              <div className="text-[10px] text-blue-600 bg-blue-50 p-1.5 rounded text-center font-sans">
                Add <b>₹{(12000 - cartSubtotal).toLocaleString('en-IN')}</b> more for free shipping!
              </div>
            )}
            <div className="flex justify-between text-neutral-900 pt-2 border-t border-neutral-200 font-bold text-sm font-sans">
              <span>Est. Total:</span>
              <span className="font-mono text-blue-700 font-bold">₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Place checkout orders button */}
          <button
            onClick={onPlaceOrder}
            className="cursor-pointer w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold uppercase tracking-wider py-2.5 px-4 rounded-xl shadow transition-transform hover:scale-102 flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Place Checkout Order
          </button>
        </div>
      )}
    </div>
  );
};
