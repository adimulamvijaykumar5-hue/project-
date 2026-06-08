import React, { useState } from "react";
import { ComboPack } from "../types";
import { X, Trash2, ShoppingBag, CheckCircle2, ShieldAlert, Sparkles, Loader2 } from "lucide-react";

interface CartDrawerProps {
  cartItems: { combo: ComboPack; quantity: number }[];
  onClose: () => void;
  onUpdateCartItemQty: (comboId: string, quantity: number) => void;
  onRemoveCartItem: (comboId: string) => void;
  onPlaceOrder: (customerDetails: { name: string; email: string; address: string; phone: string }) => Promise<boolean>;
}

export default function CartDrawer({
  cartItems,
  onClose,
  onUpdateCartItemQty,
  onRemoveCartItem,
  onPlaceOrder
}: CartDrawerProps) {
  // Checkout custom details form
  const [custName, setCustName] = useState("Sneha Nair");
  const [custEmail, setCustEmail] = useState("sneha.nair@hotmail.com");
  const [custAddress, setCustAddress] = useState("Villa 14, Lotus Green Enclave, Sector 45, Gurgaon - 122003");
  const [custPhone, setCustPhone] = useState("+91 97722 00119");
  
  // States
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutErr, setCheckoutErr] = useState<string | null>(null);

  const grandTotal = cartItems.reduce((acc, curr) => acc + (curr.combo.discountPrice * curr.quantity), 0);

  const handleExecuteCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      alert("Your cart is empty. Please pack some delicious festival combos first!");
      return;
    }
    if (!custName.trim() || !custEmail.trim() || !custAddress.trim() || !custPhone.trim()) {
      alert("Please fill out full shipping and contact information.");
      return;
    }

    setIsCheckingOut(true);
    setCheckoutErr(null);

    const success = await onPlaceOrder({
      name: custName,
      email: custEmail,
      address: custAddress,
      phone: custPhone
    });

    setIsCheckingOut(false);
    if (success) {
      alert(`🎉 Celebration Order Confirmed! Your customized festival packs will be produced with unyielding hygiene and shipped within 24 hours. Simulated WhatsApp alerts dispatched.`);
      onClose();
    }
  };

  return (
    <div className="bg-white border-l border-gray-200 w-full md:w-[460px] h-full flex flex-col justify-between shadow-2xl relative z-40" id="cart-drawer-element">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
        <div className="flex items-center gap-1.5">
          <ShoppingBag className="text-orange-500 h-5 w-5" />
          <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-tight">Shopping Gifting Basket</h3>
          <span className="bg-red-500 text-white text-[9px] px-2 py-0.5 rounded-full font-mono">{cartItems.length}</span>
        </div>
        <button
          onClick={onClose}
          className="text-gray-450 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Drawer Segment */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Cart list items */}
        <div className="space-y-4">
          <span className="text-[10px] font-bold text-gray-400 uppercase font-mono block">Loaded Combos:</span>
          
          {cartItems.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-xs">
              Your cart is empty. Choose a prebuilt festival chest or use our Custom Builder!
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.combo.id} className="border border-gray-150 p-3 rounded-2xl bg-white space-y-2 relative" id={`cart-item-${item.combo.id}`}>
                <div className="flex justify-between items-start pr-6">
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">{item.combo.name}</h4>
                    <span className="text-[9px] bg-orange-100 text-orange-850 px-2 py-0.5 rounded font-mono uppercase">Theme: {item.combo.theme}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-gray-900">Rs. {item.combo.discountPrice * item.quantity}</span>
                </div>

                {/* description / notes */}
                {item.combo.giftNote && (
                  <p className="text-[9px] italic text-purple-900 bg-purple-50 p-1.5 rounded">"Message inside box: {item.combo.giftNote}"</p>
                )}

                {/* qty controls */}
                <div className="flex justify-between items-center pt-2 border-t border-gray-50">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onUpdateCartItemQty(item.combo.id, Math.max(1, item.quantity - 1))}
                      className="bg-gray-100 hover:bg-gray-200 px-2 py-0.5 rounded text-xs font-semibold"
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateCartItemQty(item.combo.id, item.quantity + 1)}
                      className="bg-gray-100 hover:bg-gray-200 px-2 py-0.5 rounded text-xs font-semibold"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => onRemoveCartItem(item.combo.id)}
                    className="text-red-500 hover:text-red-700 text-xs font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Real-time Address and Checkout form */}
        {cartItems.length > 0 && (
          <form onSubmit={handleExecuteCheckout} className="space-y-4 pt-4 border-t border-gray-150">
            <span className="text-[10px] font-bold text-gray-400 uppercase font-mono block">Delivery & Contact Instructions:</span>
            
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">Recipient Full Name</label>
              <input
                type="text"
                required
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">WhatsApp Phone Number</label>
              <input
                type="text"
                required
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">Email Address</label>
              <input
                type="email"
                required
                value={custEmail}
                onChange={(e) => setCustEmail(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-600 block">Full Gifting Shipping Address</label>
              <textarea
                required
                rows={2}
                value={custAddress}
                onChange={(e) => setCustAddress(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs focus:ring-2 focus:ring-orange-500 focus:outline-none"
              />
            </div>

            {/* Error notifications */}
            {checkoutErr && (
              <div className="bg-red-50 border border-red-150 p-3 rounded-xl flex items-start gap-2 text-[10.5px] text-red-900">
                <ShieldAlert className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <p>{checkoutErr}</p>
              </div>
            )}

            {/* Price block inside form */}
            <div className="bg-orange-50 rounded-2xl border border-orange-100 p-4 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Festive subtotal:</span>
                <span>Rs. {grandTotal}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping & Eco-wrap charges:</span>
                <span className="text-emerald-600 font-bold">FREE Promo Deal</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-orange-200 text-sm font-extrabold text-orange-950">
                <span>Final Total Payable:</span>
                <span className="text-base font-extrabold text-orange-600 font-mono">Rs. {grandTotal}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isCheckingOut}
              id="btn-execution-checkout"
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-orange-100"
            >
              {isCheckingOut ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Validating Stocks Integrity...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Place Order & Dispatch Alerts</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>

      {/* Footer disclaimer */}
      <div className="p-4 bg-gray-50 border-t border-gray-150 text-[9.5px] text-gray-400 leading-normal">
        By checking out, you authorize Sharadha Stores to perform automated real-time inventory validation checks against our centralized database to avoid stock-outs.
      </div>
    </div>
  );
}
