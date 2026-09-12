import React, { useState } from "react";
import { ArrowLeft, ShoppingBasket } from "lucide-react";

export default function Register({ onRegister, onLoginClick }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError("Enter your name, email address, and phone number.");
      return;
    }
    if (form.password.length < 4) {
      setError("Password must contain at least 4 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const registrationError = await onRegister(form);
    if (registrationError) setError(registrationError);
  };

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8">
      <form onSubmit={submit} className="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-6 shadow-sm grid gap-5">
        <button type="button" onClick={onLoginClick} className="w-fit p-2 -ml-2 rounded-full hover:bg-gray-100" aria-label="Back to login"><ArrowLeft size={20} /></button>
        <div className="text-center"><div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center"><ShoppingBasket size={30} className="text-emerald-600" /></div><h1 className="text-2xl font-extrabold text-emerald-600 mt-3">Create customer account</h1><p className="text-sm text-gray-500 mt-1">Start shopping with FreshCart</p></div>
        <div className="grid gap-3"><input required value={form.name} onChange={update("name")} placeholder="Full name" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500" /><input required type="email" value={form.email} onChange={update("email")} placeholder="Email address" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500" /><input required type="tel" value={form.phone} onChange={update("phone")} placeholder="Phone number" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500" /><input required type="password" value={form.password} onChange={update("password")} placeholder="Password" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500" /><input required type="password" value={form.confirmPassword} onChange={update("confirmPassword")} placeholder="Confirm password" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500" /></div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" className="w-full bg-emerald-600 text-white font-bold rounded-xl py-3 hover:bg-emerald-700">Create account</button>
        <p className="text-center text-sm text-gray-500">Already registered? <button type="button" onClick={onLoginClick} className="font-semibold text-emerald-700 hover:underline">Sign in</button></p>
      </form>
    </main>
  );
}