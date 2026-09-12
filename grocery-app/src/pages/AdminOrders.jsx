import React, { useMemo, useState } from "react";
import { Search, CheckCircle2, FileText, Plus, Minus, UserPlus } from "lucide-react";
import TopBar from "../components/TopBar";
import { currency } from "../utils/format";

export default function AdminOrders({ orders, products, onBack, onMarkBilled, onCreateOrder, onProductsClick, onHistoryClick, onLogout, user, cartCount, onCartClick }) {
  const [query, setQuery] = useState("");
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [customer, setCustomer] = useState({ name: "", email: "", phone: "", address: "", payment: "Cash on delivery" });
  const [quantities, setQuantities] = useState({});
  const [formError, setFormError] = useState("");
  const visibleOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return orders;
    return orders.filter((order) => [order.id, order.name, order.phone, order.address]
      .some((value) => String(value || "").toLowerCase().includes(normalizedQuery)));
  }, [orders, query]);

  const customerHistory = useMemo(() => {
    const groups = new Map();
    orders.forEach((order) => {
      const key = order.phone || order.name;
      const current = groups.get(key) || { name: order.name, phone: order.phone, orders: [], total: 0 };
      current.orders.push(order);
      current.total += Number(order.total) || 0;
      groups.set(key, current);
    });
    return [...groups.values()].sort((a, b) => b.total - a.total);
  }, [orders]);

  const selectedItems = products
    .filter((product) => quantities[product.id] > 0)
    .map((product) => ({ ...product, qty: quantities[product.id] }));
  const selectedTotal = selectedItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  const updateCustomer = (field) => (event) => setCustomer((current) => ({ ...current, [field]: event.target.value }));
  const changeQuantity = (productId, delta) => setQuantities((current) => {
    const product = products.find((item) => item.id === productId);
    const nextQuantity = Math.min(product?.stock ?? 0, Math.max(0, (current[productId] || 0) + delta));
    return { ...current, [productId]: nextQuantity };
  });

  const submitAdminOrder = (event) => {
    event.preventDefault();
    if (!customer.name.trim() || !customer.email.trim() || !customer.phone.trim() || !customer.address.trim()) {
      setFormError("Add the customer's name, email, phone number, and address.");
      return;
    }
    if (selectedItems.length === 0) {
      setFormError("Select at least one product.");
      return;
    }
    onCreateOrder({ customer: { ...customer, name: customer.name.trim(), email: customer.email.trim().toLowerCase(), phone: customer.phone.trim(), address: customer.address.trim() }, items: selectedItems, total: selectedTotal });
    setCustomer({ name: "", email: "", phone: "", address: "", payment: "Cash on delivery" });
    setQuantities({});
    setFormError("");
    setShowOrderForm(false);
  };

  return (
    <div>
      <TopBar onBack={onBack} title="Admin billing" cartCount={cartCount} onCartClick={onCartClick} onProductsClick={onProductsClick} onHistoryClick={onHistoryClick} onLogout={onLogout} user={user} />
      <main className="max-w-5xl mx-auto px-4 py-5 pb-24 grid gap-6">
        <section className="bg-white border border-gray-100 rounded-2xl p-4">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="font-semibold">Create order for customer</h2><p className="text-xs text-gray-400 mt-1">Add a purchase and generate its bill from the store.</p></div>
            <button onClick={() => setShowOrderForm((current) => !current)} className="bg-emerald-600 text-white rounded-lg px-3 py-2 text-sm flex items-center gap-2 hover:bg-emerald-700"><UserPlus size={16} /> {showOrderForm ? "Close" : "New order"}</button>
          </div>
          {showOrderForm && (
            <form onSubmit={submitAdminOrder} className="mt-4 grid gap-4 border-t border-gray-100 pt-4">
              <div className="grid sm:grid-cols-3 gap-3">
                <input required value={customer.name} onChange={updateCustomer("name")} placeholder="Customer name" className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500" />
                <input required type="email" value={customer.email} onChange={updateCustomer("email")} placeholder="Customer email" className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500" />
                <input required value={customer.phone} onChange={updateCustomer("phone")} placeholder="Phone number" type="tel" className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500" />
                <select value={customer.payment} onChange={updateCustomer("payment")} className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white outline-none focus:border-emerald-500"><option>Cash on delivery</option><option>UPI</option><option>Card</option></select>
              </div>
              <textarea required value={customer.address} onChange={updateCustomer("address")} placeholder="Customer delivery address" rows={2} className="border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-emerald-500 resize-none" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-72 overflow-y-auto">
                {products.map((product) => (
                  <div key={product.id} className="flex items-center gap-2 border border-gray-100 rounded-xl p-2">
                    <span className="text-xl">{product.emoji}</span>
                    <div className="min-w-0 flex-1"><p className="text-sm truncate">{product.name}</p><p className={`text-xs ${product.stock > 0 ? "text-emerald-600" : "text-red-500"}`}>{product.stock > 0 ? `${product.stock} available` : "Out of stock"} · {currency(product.price)}</p></div>
                    <button type="button" onClick={() => changeQuantity(product.id, -1)} className="p-1 rounded-full hover:bg-gray-100" aria-label={`Remove ${product.name}`}><Minus size={14} /></button>
                    <span className="text-sm font-semibold w-4 text-center">{quantities[product.id] || 0}</span>
                    <button type="button" disabled={(quantities[product.id] || 0) >= product.stock} onClick={() => changeQuantity(product.id, 1)} className="p-1 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-40" aria-label={`Add ${product.name}`}><Plus size={14} /></button>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-gray-100 pt-3"><span className="font-semibold">Bill total</span><span className="font-bold text-lg">{currency(selectedTotal)}</span></div>
              {formError && <p className="text-sm text-red-500">{formError}</p>}
              <button type="submit" className="w-full sm:w-auto sm:justify-self-end bg-emerald-600 text-white font-bold rounded-xl px-5 py-3 hover:bg-emerald-700">Create and bill order</button>
            </form>
          )}
        </section>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Summary label="Orders" value={orders.length} />
          <Summary label="Pending bills" value={orders.filter((order) => !order.billedAt).length} />
          <Summary label="Billed" value={orders.filter((order) => order.billedAt).length} />
          <Summary label="Sales" value={currency(orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0))} />
        </section>

        <section>
          <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-xl px-3 py-2 mb-3">
            <Search size={16} className="text-gray-400" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search order or customer" className="outline-none text-sm w-full" />
          </div>
          <div className="grid gap-3">
            {visibleOrders.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-10">No customer purchases found.</p>
            ) : visibleOrders.map((order) => (
              <article key={order.id} className="bg-white border border-gray-100 rounded-2xl p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{order.id} · {order.name}</p>
                    <p className="text-xs text-gray-500">{order.phone} · {order.address}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(order.createdAt).toLocaleString()} · {order.payment}{order.source === "admin" ? " · Admin order" : ""}</p>
                  </div>
                  {order.billedAt ? (
                    <span className="text-xs text-emerald-700 bg-emerald-50 rounded-full px-2 py-1 flex items-center gap-1"><CheckCircle2 size={14} /> {order.billNumber}</span>
                  ) : (
                    <button onClick={() => onMarkBilled(order.id)} className="text-sm bg-emerald-600 text-white rounded-lg px-3 py-2 hover:bg-emerald-700 flex items-center gap-2"><FileText size={16} /> Mark billed</button>
                  )}
                </div>
                <div className="border-t border-gray-100 mt-3 pt-3 grid gap-2 text-sm">
                  {order.items.map((item) => <div key={item.id} className="flex justify-between"><span>{item.emoji} {item.name} x {item.qty}</span><span>{currency(item.price * item.qty)}</span></div>)}
                  <div className="border-t border-gray-100 pt-2 mt-1 flex justify-between font-bold"><span>Total</span><span>{currency(order.total)}</span></div>
                </div>
              </article>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}

function Summary({ label, value }) {
  return <div className="bg-white border border-gray-100 rounded-2xl p-4"><p className="text-xs text-gray-400">{label}</p><p className="font-bold text-lg mt-1">{value}</p></div>;
}