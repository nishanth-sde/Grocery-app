import React from "react";
import { Pencil, Plus } from "lucide-react";
import TopBar from "../components/TopBar";
import { currency } from "../utils/format";

export default function AdminProducts({ products, onBack, onEditProduct, onAddProduct, onBillingClick, onHistoryClick, onLogout, user, cartCount, onCartClick }) {
  return (
    <div>
      <TopBar onBack={onBack} title="Product management" cartCount={cartCount} onCartClick={onCartClick} onAdminClick={onBillingClick} onHistoryClick={onHistoryClick} onLogout={onLogout} user={user} />
      <main className="max-w-5xl mx-auto px-4 py-5 pb-24">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div><h2 className="font-semibold">Inventory and product details</h2><p className="text-xs text-gray-400 mt-1">Edit pricing, product information, or available quantity.</p></div>
          <button onClick={onAddProduct} className="bg-emerald-600 text-white rounded-lg px-3 py-2 text-sm flex items-center gap-2 hover:bg-emerald-700"><Plus size={16} /> Add product</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {products.map((product) => (
            <article key={product.id} className="bg-white border border-gray-100 rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <span className="text-4xl">{product.emoji}</span>
                <div className="min-w-0 flex-1"><p className="font-medium truncate">{product.name}</p><p className="text-xs text-gray-400">{product.unit}</p><p className="text-sm font-bold mt-1">{currency(product.price)}</p></div>
                <button onClick={() => onEditProduct(product)} className="p-2 rounded-full hover:bg-gray-100 text-emerald-700" aria-label={`Edit ${product.name}`}><Pencil size={17} /></button>
              </div>
              <div className={`mt-3 text-sm font-medium ${product.stock > 0 ? "text-emerald-600" : "text-red-500"}`}>{product.stock > 0 ? `${product.stock} available` : "Out of stock"}</div>
            </article>
          ))}
        </div>
        <button onClick={onBillingClick} className="mt-6 text-sm text-emerald-700 font-medium hover:underline">Open admin billing</button>
      </main>
    </div>
  );
}