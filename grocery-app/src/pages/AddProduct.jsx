import React, { useEffect, useState } from "react";
import TopBar from "../components/TopBar";
import { CATEGORIES } from "../data/products";

const EMPTY_FORM = {
  name: "",
  unit: "",
  price: "",
  mrp: "",
  stock: "",
  category: CATEGORIES[0].id,
  emoji: "🛒",
};

export default function AddProduct({ onAdd, onSave, product, categories = [], onBack, cartCount, onCartClick, user, onLogout }) {
  const categoryOptions = categories.length > 0 ? categories : CATEGORIES;
  const [form, setForm] = useState(product ? { ...product, price: String(product.price), mrp: String(product.mrp), stock: String(product.stock) } : { ...EMPTY_FORM, category: categoryOptions[0].id });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (product) setForm({ ...product, price: String(product.price), mrp: String(product.mrp), stock: String(product.stock) });
  }, [product]);

  const setField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Enter a product name.";
    if (!form.unit.trim()) next.unit = "Enter a unit, e.g. 500 g.";
    if (!form.price || Number(form.price) <= 0) next.price = "Enter a price greater than 0.";
    if (form.stock === "" || Number(form.stock) < 0) next.stock = "Enter available quantity.";
    if (form.mrp && Number(form.mrp) < Number(form.price)) next.mrp = "MRP can't be less than the price.";
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const updatedProduct = {
      id: product?.id ?? Date.now(),
      name: form.name.trim(),
      unit: form.unit.trim(),
      price: Number(form.price),
      mrp: form.mrp ? Number(form.mrp) : Number(form.price),
      stock: Number(form.stock),
      category: form.category,
      emoji: form.emoji.trim() || "🛒",
    };

    if (product) onSave(updatedProduct);
    else onAdd(updatedProduct);

    setForm(EMPTY_FORM);
    onBack();
  };

  return (
    <div>
      <TopBar onBack={onBack} title={product ? "Edit product" : "Add new product"} cartCount={cartCount} onCartClick={onCartClick} user={user} onLogout={onLogout} />

      <form onSubmit={handleSubmit} className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="name" className="text-sm font-medium">Product name</label>
          <input
            id="name"
            value={form.name}
            onChange={setField("name")}
            placeholder="e.g. Cucumber"
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500"
          />
          {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="unit" className="text-sm font-medium">Unit / pack size</label>
          <input
            id="unit"
            value={form.unit}
            onChange={setField("unit")}
            placeholder="e.g. 500 g"
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500"
          />
          {errors.unit && <p className="text-xs text-red-500">{errors.unit}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="price" className="text-sm font-medium">Price (₹)</label>
            <input
              id="price"
              type="number"
              min="0"
              value={form.price}
              onChange={setField("price")}
              placeholder="e.g. 30"
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
            {errors.price && <p className="text-xs text-red-500">{errors.price}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="mrp" className="text-sm font-medium">MRP (₹, optional)</label>
            <input
              id="mrp"
              type="number"
              min="0"
              value={form.mrp}
              onChange={setField("mrp")}
              placeholder="e.g. 35"
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
            {errors.mrp && <p className="text-xs text-red-500">{errors.mrp}</p>}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="stock" className="text-sm font-medium">Available quantity</label>
          <input
            id="stock"
            type="number"
            min="0"
            value={form.stock}
            onChange={setField("stock")}
            placeholder="e.g. 25"
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500"
          />
          {errors.stock && <p className="text-xs text-red-500">{errors.stock}</p>}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="category" className="text-sm font-medium">Category</label>
          <select
            id="category"
            value={form.category}
            onChange={setField("category")}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500 bg-white"
          >
            {categoryOptions.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="emoji" className="text-sm font-medium">Icon (emoji)</label>
          <input
            id="emoji"
            value={form.emoji}
            onChange={setField("emoji")}
            placeholder="🥒"
            maxLength={2}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500 w-20"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-emerald-600 text-white font-bold rounded-xl py-3 mt-2 hover:bg-emerald-700 active:scale-[0.98] transition"
        >
          {product ? "Save changes" : "Add product"}
        </button>
      </form>
    </div>
  );
}