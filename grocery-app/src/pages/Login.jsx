import React, { useState } from "react";
import { ShieldCheck, ShoppingBasket } from "lucide-react";

export default function Login({ onLogin, onRegisterClick }) {
  const [role, setRole] = useState("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || password.length < 4) {
      setError("Enter a valid email and a password with at least 4 characters.");
      return;
    }
    const loginError = await onLogin({ role, email: normalizedEmail, password });
    if (loginError) setError(loginError);
  };

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8">
      <form onSubmit={submit} className="w-full max-w-md bg-white border border-gray-100 rounded-2xl p-6 shadow-sm grid gap-5">
        <div className="text-center"><div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center"><ShoppingBasket size={30} className="text-emerald-600" /></div><h1 className="text-2xl font-extrabold text-emerald-600 mt-3">FreshCart</h1><p className="text-sm text-gray-500 mt-1">Sign in to continue</p></div>
        
        <div className="grid gap-3"><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500" /><input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500" /></div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" className="w-full bg-emerald-600 text-white font-bold rounded-xl py-3 hover:bg-emerald-700">Sign in</button>
        {role === "customer" && (
          <p className="text-center text-sm text-gray-500">New customer? <button type="button" onClick={onRegisterClick} className="font-semibold text-emerald-700 hover:underline">Create an account</button></p>
        )}
      </form>
    </main>
  );
}