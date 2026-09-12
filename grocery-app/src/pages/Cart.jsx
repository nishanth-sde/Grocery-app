import React from "react";
import { X } from "lucide-react";
import QtyControl from "../components/QtyControl";
import { currency } from "../utils/format";

export default function Cart({ cart, products, onAdd, onRemove, onClose, onCheckout }) {
  const lines = Object.entries(cart)
    .map(([id, qty]) => ({ product: products.find((p) => p.id === Number(id)), qty }))
    .filter((l) => l.product && l.qty > 0);

  const total = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const savings = lines.reduce((sum, l) => sum + (l.product.mrp - l.product.price) * l.qty, 0);

  return (
    <div className="fixed inset-0 z-30 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white h-full flex flex-col shadow-xl">
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-base">Your cart</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3">
          {lines.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-2">
              <span className="text-4xl">🛒</span>
              <p className="text-sm text-gray-400">Your cart is empty</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {lines.map(({ product, qty }) => (
                <div key={product.id} className="flex items-center gap-3 border-b border-gray-50 pb-3">
                  <div className="w-12 h-12 flex items-center justify-center text-2xl bg-gray-50 rounded-xl shrink-0">
                    {product.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{product.name}</p>
                    <p className="text-xs text-gray-400">{product.unit}</p>
                    <p className="text-sm font-bold mt-0.5">{currency(product.price * qty)}</p>
                  </div>
                  <QtyControl qty={qty} onAdd={() => onAdd(product)} onRemove={() => onRemove(product)} />
                </div>
              ))}
            </div>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-gray-100 p-4">
            {savings > 0 && (
              <p className="text-xs text-emerald-600 font-medium mb-2">
                You saved {currency(savings)} on this order
              </p>
            )}
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500">Total</span>
              <span className="font-bold text-lg">{currency(total)}</span>
            </div>
            <button onClick={onCheckout} className="w-full bg-emerald-600 text-white font-bold rounded-xl py-3 hover:bg-emerald-700 active:scale-[0.98] transition">
              Proceed to checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
