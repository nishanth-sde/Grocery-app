import React from "react";
import QtyControl from "./QtyControl";
import { currency } from "../utils/format";

export default function ProductCard({ product, qty, onAdd, onRemove }) {
  return (
    <div className="border border-gray-100 rounded-2xl p-3 flex flex-col bg-white">
      <div className="h-20 flex items-center justify-center text-4xl bg-gray-50 rounded-xl mb-2">
        {product.emoji}
      </div>
      <p className="text-xs text-gray-400">{product.unit}</p>
      <p className="text-sm font-medium leading-snug mb-2 line-clamp-2">{product.name}</p>
      <p className={`text-[11px] font-medium mb-2 ${product.stock > 0 ? "text-emerald-600" : "text-red-500"}`}>
        {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
      </p>
      <div className="mt-auto flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-sm font-bold">{currency(product.price)}</span>
          {product.mrp > product.price && (
            <span className="text-[11px] text-gray-400 line-through">{currency(product.mrp)}</span>
          )}
        </div>
        <QtyControl qty={qty} onAdd={onAdd} onRemove={onRemove} canAdd={product.stock > qty} />
      </div>
    </div>
  );
}
