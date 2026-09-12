import React from "react";
import { Search, ShoppingCart, ArrowLeft, Clock, Plus, ReceiptText, ShieldCheck, Package, Users, LogOut } from "lucide-react";

export default function TopBar({ onCartClick, cartCount, onBack, title, onAddClick, onOrdersClick, onAdminClick, onProductsClick, onHistoryClick, onLogout, user }) {
  return (
    <div className="sticky top-0 z-20 bg-white border-b border-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
        {onBack ? (
          <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100">
            <ArrowLeft size={20} />
          </button>
        ) : (
          <div className="flex flex-col leading-tight">
            <span className="font-extrabold text-xl text-emerald-600 tracking-tight">FreshCart</span>
            <span className="flex items-center gap-1 text-[11px] text-gray-500">
              <Clock size={11} /> Delivery in 15 minutes
            </span>
          </div>
        )}

        {title && <h1 className="font-semibold text-base flex-1">{title}</h1>}

        {user && (
          <span className="hidden sm:block max-w-32 truncate text-xs font-semibold text-gray-600" title={user.name || user.email}>
            Hi, {user.name || user.email}
          </span>
        )}

        {!title && (
          <div className="flex-1 flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-2 ml-2">
            <Search size={16} className="text-gray-400" />
            <input
              placeholder='Search "milk"'
              className="bg-transparent outline-none text-sm w-full placeholder:text-gray-400"
            />
          </div>
        )}
        {onAddClick && (
          <button
            onClick={onAddClick}
            className="p-2 rounded-full hover:bg-gray-100 shrink-0"
            aria-label="Add new product"
          >
            <Plus size={22} className="text-emerald-600" />
          </button>
        )}
        {onOrdersClick && (
          <button
            onClick={onOrdersClick}
            className="p-2 rounded-full hover:bg-gray-100 shrink-0"
            aria-label="View order history"
            title="Order history"
          >
            <ReceiptText size={22} className="text-emerald-600" />
          </button>
        )}
        {onAdminClick && (
          <button
            onClick={onAdminClick}
            className="px-2.5 py-2 rounded-lg hover:bg-emerald-50 shrink-0 flex items-center gap-1.5 text-emerald-700"
            aria-label="Open admin billing"
            title="Admin billing"
          >
            <ShieldCheck size={22} className="text-emerald-600" />
            <span className="text-xs font-semibold">Admin</span>
          </button>
        )}
        {onProductsClick && (
          <button onClick={onProductsClick} className="p-2 rounded-full hover:bg-gray-100 shrink-0" aria-label="Open product management" title="Product management">
            <Package size={22} className="text-emerald-600" />
          </button>
        )}
        {onHistoryClick && (
          <button onClick={onHistoryClick} className="px-2.5 py-2 rounded-lg hover:bg-emerald-50 shrink-0 flex items-center gap-1.5 text-emerald-700" aria-label="Open admin purchase history" title="Admin purchase history">
            <Users size={20} className="text-emerald-600" />
            <span className="text-xs font-semibold">Customers</span>
          </button>
        )}
        <button
          onClick={onCartClick}
          className="relative p-2 rounded-full hover:bg-gray-100 shrink-0"
          aria-label="Open cart"
        >
          <ShoppingCart size={22} className="text-emerald-600" />
          {cartCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 bg-emerald-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {cartCount}
            </span>
          )}
        </button>
        {onLogout && (
          <button onClick={onLogout} className="p-2 rounded-full hover:bg-gray-100 shrink-0" aria-label={`Log out ${user?.email || "user"}`} title={`Log out ${user?.email || "user"}`}>
            <LogOut size={20} className="text-gray-500" />
          </button>
        )}
      </div>
    </div>
  );
}
