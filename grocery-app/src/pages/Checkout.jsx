import React, { useEffect, useState } from "react";
import { CreditCard, MapPin } from "lucide-react";
import TopBar from "../components/TopBar";
import { currency } from "../utils/format";

export default function Checkout({ lines, onBack, onPlaceOrder, cartCount, onCartClick, user, onLogout }) {
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "", address: "", payment: "Cash on delivery" });
  const [error, setError] = useState("");
  const total = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);

  useEffect(() => {
    setForm((current) => ({ ...current, name: user?.name || current.name, phone: user?.phone || current.phone }));
  }, [user]);

  const updateField = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setError("Add your name, phone number, and delivery address.");
      return;
    }
    onPlaceOrder({ ...form, total });
  };

  return (
    <div>
      <TopBar onBack={onBack} title="Billing & checkout" cartCount={cartCount} onCartClick={onCartClick} user={user} onLogout={onLogout} />
      <form onSubmit={submit} className="max-w-2xl mx-auto px-4 py-5 pb-24 grid gap-5">
        <section className="bg-white border border-gray-100 rounded-2xl p-4 grid gap-3">
          <h2 className="font-semibold flex items-center gap-2"><MapPin size={18} className="text-emerald-600" /> Delivery details</h2>
          <input required value={form.name} onChange={updateField("name")} placeholder="Full name" className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500" />
          <input required value={form.phone} onChange={updateField("phone")} placeholder="Phone number" type="tel" className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500" />
          <textarea required value={form.address} onChange={updateField("address")} placeholder="Delivery address" rows={3} className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500 resize-none" />
        </section>

        <section className="bg-white border border-gray-100 rounded-2xl p-4 grid gap-3">
          <h2 className="font-semibold flex items-center gap-2"><CreditCard size={18} className="text-emerald-600" /> Payment method</h2>
          <select value={form.payment} onChange={updateField("payment")} className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500 bg-white">
            <option>Cash on delivery</option>
            <option>UPI</option>
            <option>Card</option>
          </select>
        </section>

        <section className="bg-white border border-gray-100 rounded-2xl p-4">
          <h2 className="font-semibold mb-3">Selected products</h2>
          <div className="grid gap-2">
            {lines.map(({ product, qty }) => (
              <div key={product.id} className="flex items-center justify-between text-sm">
                <span>{product.emoji} {product.name} x {qty}</span>
                <span className="font-medium">{currency(product.price * qty)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between font-bold">
            <span>Total</span><span>{currency(total)}</span>
          </div>
        </section>

        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={lines.length === 0} className="w-full bg-emerald-600 text-white font-bold rounded-xl py-3 hover:bg-emerald-700 disabled:bg-gray-300 transition">
          Place order · {currency(total)}
        </button>
      </form>
    </div>
  );
}