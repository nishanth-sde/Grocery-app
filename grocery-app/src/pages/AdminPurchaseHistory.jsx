import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import TopBar from "../components/TopBar";
import { currency } from "../utils/format";

export default function AdminPurchaseHistory({ orders, onBack, onBillingClick, onProductsClick, onLogout, user, cartCount, onCartClick }) {
  const [query, setQuery] = useState("");
  const customers = useMemo(() => {
    const groups = new Map();
    orders.forEach((order) => {
      const key = order.phone || order.name;
      const customer = groups.get(key) || { name: order.name, phone: order.phone, orders: [], total: 0 };
      customer.orders.push(order);
      customer.total += Number(order.total) || 0;
      groups.set(key, customer);
    });
    return [...groups.values()].filter((customer) => `${customer.name} ${customer.phone}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => b.total - a.total);
  }, [orders, query]);

  return (
    <div>
      <TopBar onBack={onBack} title="Customer purchase history" cartCount={cartCount} onCartClick={onCartClick} onAdminClick={onBillingClick} onProductsClick={onProductsClick} onLogout={onLogout} user={user} />
      <main className="max-w-5xl mx-auto px-4 py-5 pb-24">
        <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-xl px-3 py-2 mb-4"><Search size={16} className="text-gray-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customer or phone" className="outline-none text-sm w-full" /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {customers.length === 0 ? <p className="text-sm text-gray-400 text-center py-12">No purchase history found.</p> : customers.map((customer) => (
            <article key={customer.phone || customer.name} className="bg-white border border-gray-100 rounded-2xl p-4">
              <div className="flex justify-between gap-3"><div><p className="font-semibold">{customer.name}</p><p className="text-xs text-gray-400">{customer.phone}</p></div><span className="font-bold">{currency(customer.total)}</span></div>
              <div className="border-t border-gray-100 mt-3 pt-3 grid gap-2 text-sm">{customer.orders.map((order) => <div key={order.id} className="flex justify-between"><span>{order.id} · {new Date(order.createdAt).toLocaleDateString()}</span><span>{currency(order.total)}</span></div>)}</div>
              <p className="text-xs text-gray-500 mt-3">{customer.orders.length} purchase{customer.orders.length === 1 ? "" : "s"} · {customer.orders.filter((order) => order.billedAt).length} billed</p>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}