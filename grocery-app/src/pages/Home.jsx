import React from "react";
import { MapPin } from "lucide-react";
import TopBar from "../components/TopBar";
import ProductCard from "../components/ProductCard";
import { CATEGORIES, PRODUCTS } from "../data/products";

export default function Home({ onSelectCategory, cart, onAdd, onRemove, onCartClick, cartCount, onAddProductClick, onOrdersClick, onAdminClick, products, categories = CATEGORIES, user, onLogout }) {
  return (
    <div>
      <TopBar onCartClick={onCartClick} cartCount={cartCount} onAddClick={onAddProductClick} onOrdersClick={onOrdersClick} onAdminClick={onAdminClick} user={user} onLogout={onLogout}/>
      <div className="max-w-5xl mx-auto px-4 pt-4 pb-2">
        <div className="rounded-2xl bg-emerald-600 text-white p-5 flex items-center justify-between overflow-hidden">
          <div>
            <p className="text-lg font-bold leading-tight mb-1">
              Groceries delivered
              <br />
              in 15 minutes
            </p>
            <p className="text-xs text-emerald-100 flex items-center gap-1">
              <MapPin size={12} /> Delivering to your address
            </p>
          </div>
          <div className="text-5xl">🛒</div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-4">
        <h2 className="text-sm font-semibold text-gray-500 mb-3">Shop by category</h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => onSelectCategory(c.id)}
              className="flex flex-col items-center gap-2 bg-white border border-gray-100 rounded-2xl p-3 hover:border-emerald-300 transition"
            >
              <span className="text-3xl">{c.emoji}</span>
              <span className="text-[11px] font-medium text-center leading-tight">{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 pb-24">
        <h2 className="text-sm font-semibold text-gray-500 mb-3">Popular right now</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {products.slice(0, 8).map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              qty={cart[p.id] || 0}
              onAdd={() => onAdd(p)}
              onRemove={() => onRemove(p)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
