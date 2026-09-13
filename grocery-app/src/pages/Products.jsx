import React, { useMemo } from "react";
import TopBar from "../components/TopBar";
import ProductCard from "../components/ProductCard";
import { CATEGORIES } from "../data/products";

export default function Products({ categoryId, onBack, cart, onAdd, onRemove, onCartClick, cartCount, products, categories = CATEGORIES, onOrdersClick, onAdminClick, user, onLogout }) {
  const category = categories.find((c) => c.id === categoryId);
  const items = useMemo(() => products.filter((p) => p.category === categoryId), [categoryId, products]);

  return (
    <div>
      <TopBar onCartClick={onCartClick} cartCount={cartCount} onBack={onBack} title={category?.name} onOrdersClick={onOrdersClick} onAdminClick={onAdminClick} user={user} onLogout={onLogout} />
      <div className="max-w-5xl mx-auto px-4 py-4 pb-24">
        {items.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-16">No products in this category yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {items.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                qty={cart[p.id] || 0}
                onAdd={() => onAdd(p)}
                onRemove={() => onRemove(p)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
