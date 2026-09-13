import React, { useState } from "react";
import { Pencil, Plus, Trash2, Tags, X } from "lucide-react";
import TopBar from "../components/TopBar";
import { currency } from "../utils/format";

export default function AdminProducts({ products, categories, onBack, onEditProduct, onDeleteProduct, onAddCategory, onUpdateCategory, onDeleteCategory, onAddProduct, onBillingClick, onHistoryClick, onLogout, user, cartCount, onCartClick }) {
  const [categoryModal, setCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryForm, setCategoryForm] = useState({ id: "", name: "", emoji: "🛒" });
  const [categoryError, setCategoryError] = useState("");

  const openCategoryForm = (category = null) => {
    setEditingCategory(category);
    setCategoryForm(category ? { ...category } : { id: "", name: "", emoji: "🛒" });
    setCategoryError("");
    setCategoryModal(true);
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    try {
      const category = {
        id: categoryForm.id.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
        name: categoryForm.name.trim(),
        emoji: categoryForm.emoji.trim() || "🛒",
      };
      if (!category.id || !category.name) throw new Error("Category ID and name are required.");
      if (editingCategory) await onUpdateCategory(editingCategory.id, category);
      else await onAddCategory(category);
      setCategoryModal(false);
    } catch (error) {
      setCategoryError(error instanceof Error ? error.message : "Unable to save category.");
    }
  };

  const removeCategory = async (category) => {
    if (!window.confirm(`Delete ${category.name}?`)) return;
    try { await onDeleteCategory(category.id); } catch (error) { window.alert(error.message); }
  };
  const handleDelete = async (product) => {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    try {
      await onDeleteProduct(product.id);
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <div>
      <TopBar onBack={onBack} title="Product management" cartCount={cartCount} onCartClick={onCartClick} onAdminClick={onBillingClick} onHistoryClick={onHistoryClick} onLogout={onLogout} user={user} />
      <main className="max-w-5xl mx-auto px-4 py-5 pb-24">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div><h2 className="font-semibold">Inventory and product details</h2><p className="text-xs text-gray-400 mt-1">Edit pricing, product information, or available quantity.</p></div>
          <button onClick={onAddProduct} className="bg-emerald-600 text-white rounded-lg px-3 py-2 text-sm flex items-center gap-2 hover:bg-emerald-700"><Plus size={16} /> Add product</button>
          <button onClick={() => openCategoryForm()} className="border border-emerald-600 text-emerald-700 rounded-lg px-3 py-2 text-sm flex items-center gap-2 hover:bg-emerald-50"><Tags size={16} /> Categories</button>
        </div>
        {categoryModal && (
          <div className="fixed inset-0 z-30 flex items-center justify-center px-4">
            <button className="absolute inset-0 bg-black/40" onClick={() => setCategoryModal(false)} aria-label="Close category dialog" />
            <form onSubmit={saveCategory} className="relative z-10 w-full max-w-lg bg-white rounded-2xl p-5 shadow-xl grid gap-4">
              <div className="flex items-center justify-between"><h2 className="font-semibold">Manage categories</h2><button type="button" onClick={() => setCategoryModal(false)} className="p-2 rounded-full hover:bg-gray-100" aria-label="Close"><X size={18} /></button></div>
              <div className="grid gap-2"><input required disabled={Boolean(editingCategory)} value={categoryForm.id} onChange={(event) => setCategoryForm((current) => ({ ...current, id: event.target.value }))} placeholder="category-id, e.g. frozen" className="border border-gray-200 rounded-xl px-3 py-2 text-sm disabled:bg-gray-100" /><input required value={categoryForm.name} onChange={(event) => setCategoryForm((current) => ({ ...current, name: event.target.value }))} placeholder="Category name" className="border border-gray-200 rounded-xl px-3 py-2 text-sm" /><input value={categoryForm.emoji} onChange={(event) => setCategoryForm((current) => ({ ...current, emoji: event.target.value }))} placeholder="Emoji, e.g. 🧊" maxLength={8} className="border border-gray-200 rounded-xl px-3 py-2 text-sm w-24" /></div>
              {categoryError && <p className="text-sm text-red-500">{categoryError}</p>}
              <button type="submit" className="bg-emerald-600 text-white rounded-xl py-2.5 font-semibold">{editingCategory ? "Save category" : "Add category"}</button>
              <div className="border-t border-gray-100 pt-3 grid gap-2 max-h-48 overflow-y-auto">{categories.map((category) => <div key={category.id} className="flex items-center gap-2 text-sm"><span>{category.emoji}</span><span className="flex-1">{category.name}</span><button type="button" onClick={() => openCategoryForm(category)} className="p-1 text-emerald-700" aria-label={`Edit ${category.name}`}><Pencil size={15} /></button><button type="button" onClick={() => removeCategory(category)} className="p-1 text-red-500" aria-label={`Delete ${category.name}`}><Trash2 size={15} /></button></div>)}</div>
            </form>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {products.map((product) => (
            <article key={product.id} className="bg-white border border-gray-100 rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <span className="text-4xl">{product.emoji}</span>
                <div className="min-w-0 flex-1"><p className="font-medium truncate">{product.name}</p><p className="text-xs text-gray-400">{product.unit}</p><p className="text-sm font-bold mt-1">{currency(product.price)}</p></div>
                <div className="flex gap-1"><button onClick={() => onEditProduct(product)} className="p-2 rounded-full hover:bg-gray-100 text-emerald-700" aria-label={`Edit ${product.name}`}><Pencil size={17} /></button><button onClick={() => handleDelete(product)} className="p-2 rounded-full hover:bg-red-50 text-red-500" aria-label={`Delete ${product.name}`}><Trash2 size={17} /></button></div>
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