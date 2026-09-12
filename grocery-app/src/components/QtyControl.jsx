import React from "react";
import { Plus, Minus } from "lucide-react";

export default function QtyControl({ qty, onAdd, onRemove, canAdd = true }) {
  if (qty === 0) {
    return (
      <button
        onClick={onAdd}
        disabled={!canAdd}
        className="border border-emerald-600 text-emerald-600 text-xs font-bold rounded-lg px-3 py-1.5 hover:bg-emerald-50 active:scale-95 transition"
      >
        {canAdd ? "ADD" : "SOLD OUT"}
      </button>
    );
  }
  return (
    <div className="flex items-center gap-2 bg-emerald-600 text-white rounded-lg px-1.5 py-1">
      <button onClick={onRemove} className="p-0.5" aria-label="Decrease quantity">
        <Minus size={14} />
      </button>
      <span className="text-xs font-bold w-4 text-center">{qty}</span>
      <button onClick={onAdd} disabled={!canAdd} className="p-0.5 disabled:opacity-40" aria-label="Increase quantity">
        <Plus size={14} />
      </button>
    </div>
  );
}
