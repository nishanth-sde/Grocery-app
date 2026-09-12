import React from "react";
import TopBar from "../components/TopBar";
import { currency } from "../utils/format";

export default function OrderHistory({ orders, onBack, cartCount, onCartClick, onAdminClick, onLogout, user }) {
  return (
    <div>
      <TopBar onBack={onBack} title="Order history" cartCount={cartCount} onCartClick={onCartClick} onAdminClick={onAdminClick} onLogout={onLogout} user={user} />
      <main className="max-w-2xl mx-auto px-4 py-5 pb-24 grid gap-4">
        {orders.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-16">Your completed orders will appear here.</p>
        ) : orders.map((order) => (
          <article key={order.id} className="bg-white border border-gray-100 rounded-2xl p-4">
            <div className="flex justify-between gap-3 mb-3">
              <div>
                <p className="font-semibold">Order {order.id}</p>
                <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 rounded-full px-2 py-1 h-fit">{order.billedAt ? "Billed" : "Placed"}</span>
            </div>
            <div className="grid gap-2 text-sm">
              {order.items.map((item) => <div key={item.id} className="flex justify-between"><span>{item.emoji} {item.name} x {item.qty}</span><span>{currency(item.price * item.qty)}</span></div>)}
            </div>
            <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between font-bold"><span>Total</span><span>{currency(order.total)}</span></div>
            <p className="text-xs text-gray-400 mt-2">Paid via {order.payment}</p>
          </article>
        ))}
      </main>
    </div>
  );
}