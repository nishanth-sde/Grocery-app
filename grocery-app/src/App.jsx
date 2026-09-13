import React, { useEffect, useState } from "react";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import AddProduct from "./pages/AddProduct";
import Checkout from "./pages/Checkout";
import OrderHistory from "./pages/OrderHistory";
import AdminOrders from "./pages/AdminOrders";
import AdminProducts from "./pages/AdminProducts";
import AdminPurchaseHistory from "./pages/AdminPurchaseHistory";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { api } from "./api";

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authScreen, setAuthScreen] = useState("login");
  const [view, setView] = useState({ screen: "home" });
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState({}); // { [productId]: qty }
  const [cartOpen, setCartOpen] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setAuthChecking(false));
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    setLoading(true);
    Promise.all([api.products(), api.categories(), user.role === "admin" ? api.allOrders() : api.orders(user.email)])
      .then(([loadedProducts, loadedCategories, loadedOrders]) => {
        if (active) { setProducts(loadedProducts); setCategories(loadedCategories); setOrders(api.normalizeOrders(loadedOrders)); }
      })
      .catch((error) => console.error(error))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [user]);

  const addProduct = async (product) => {
    const created = await api.createProduct(product);
    setProducts((prev) => [...prev, created]);
  };

  const updateProduct = async (product) => {
    const updated = await api.updateProduct(product.id, product);
    setProducts((prev) => prev.map((item) => item.id === updated.id ? updated : item));
  };

  const deleteProduct = async (productId) => {
    await api.deleteProduct(productId);
    setProducts((prev) => prev.filter((product) => product.id !== productId));
  };

  const addCategory = async (category) => {
    const created = await api.createCategory(category);
    setCategories((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
  };

  const updateCategory = async (id, category) => {
    const updated = await api.updateCategory(id, category);
    setCategories((prev) => prev.map((item) => item.id === id ? updated : item));
  };

  const deleteCategory = async (id) => {
    await api.deleteCategory(id);
    setCategories((prev) => prev.filter((category) => category.id !== id));
  };

  const addToCart = (product) =>
    setCart((prev) => {
      const currentQuantity = prev[product.id] || 0;
      if (currentQuantity >= product.stock) return prev;
      return { ...prev, [product.id]: currentQuantity + 1 };
    });

  const removeFromCart = (product) =>
    setCart((prev) => {
      const next = { ...prev };
      if (!next[product.id]) return prev;
      next[product.id] -= 1;
      if (next[product.id] <= 0) delete next[product.id];
      return next;
    });

  const cartLines = Object.entries(cart)
    .map(([id, qty]) => ({ product: products.find((item) => item.id === Number(id)), qty }))
    .filter((line) => line.product && line.qty > 0);

  const placeOrder = async (billingDetails) => {
    const created = await api.createOrder({
      customer_email: user.email,
      customer_name: billingDetails.name,
      phone: billingDetails.phone,
      address: billingDetails.address,
      payment: billingDetails.payment,
      items: cartLines.map(({ product, qty }) => ({ product_id: product.id, quantity: qty })),
    });
    setOrders((prev) => [created, ...prev]);
    setProducts(await api.products());
    setCart({});
    setView({ screen: "orders" });
  };

  const markOrderBilled = async (orderId) => {
    const billed = await api.billOrder(orderId);
    setOrders((prev) => prev.map((order) => order.id === billed.id ? billed : order));
  };

  const createAdminOrder = async ({ customer, items }) => {
    const created = await api.createOrder({
      customer_email: customer.email,
      customer_name: customer.name,
      phone: customer.phone,
      address: customer.address,
      payment: customer.payment,
      items: items.map((item) => ({ product_id: item.id, quantity: item.qty })),
    });
    const billed = await api.billOrder(created.id);
    setOrders((prev) => [billed, ...prev]);
    setProducts(await api.products());
  };

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const login = async (credentials) => {
    try {
      const loggedIn = await api.login({ email: credentials.email, password: credentials.password });
      setUser(loggedIn);
    } catch (error) {
      return error.message;
    }
    setView({ screen: "home" });
    return null;
  };

  const logout = async () => {
    await api.logout().catch(() => {});
    setUser(null);
    setCart({});
    setView({ screen: "home" });
  };

  const registerCustomer = async (payload) => {
    try {
      const registered = await api.register(payload);
      setUser(registered);
      setView({ screen: "home" });
    } catch (error) {
      return error.message;
    }
    return null;
  };

  if (authChecking) return <div className="min-h-screen grid place-items-center text-sm text-gray-500">Checking session...</div>;

  if (!user && authScreen === "register") {
    return <Register onRegister={registerCustomer} onLoginClick={() => setAuthScreen("login")} />;
  }

  if (!user) return <Login onLogin={login} onRegisterClick={() => setAuthScreen("register")} />;

  if (loading) return <div className="min-h-screen grid place-items-center text-sm text-gray-500">Loading FreshCart...</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      {view.screen === "home" && (
        <Home
          onSelectCategory={(categoryId) => setView({ screen: "products", categoryId })}
          cart={cart}
          onAdd={addToCart}
          onRemove={removeFromCart}
          onCartClick={() => setCartOpen(true)}
          cartCount={cartCount}
          products={products}
          categories={categories}
          onAddProductClick={user.role === "admin" ? () => setView({ screen: "addProduct" }) : undefined}
          onOrdersClick={() => setView({ screen: "orders" })}
          onAdminClick={user.role === "admin" ? () => setView({ screen: "admin" }) : undefined}
          onLogout={logout}
          user={user}
        />
      )}

      {view.screen === "products" && (
        <Products
          categoryId={view.categoryId}
          onBack={() => setView({ screen: "home" })}
          cart={cart}
          onAdd={addToCart}
          onRemove={removeFromCart}
          onCartClick={() => setCartOpen(true)}
          cartCount={cartCount}
          products={products}
          categories={categories}
          onOrdersClick={() => setView({ screen: "orders" })}
          onAdminClick={user.role === "admin" ? () => setView({ screen: "admin" }) : undefined}
          onLogout={logout}
          user={user}
        />
      )}

      {view.screen === "addProduct" && user.role === "admin" && (
        <AddProduct
          onAdd={addProduct}
          categories={categories}
          onBack={() => setView({ screen: "home" })}
          cartCount={cartCount}
          onCartClick={() => setCartOpen(true)}
          onLogout={logout}
          user={user}
        />
      )}

      {view.screen === "editProduct" && user.role === "admin" && (
        <AddProduct
          product={view.product}
          categories={categories}
          onSave={updateProduct}
          onBack={() => setView({ screen: "admin" })}
          cartCount={cartCount}
          onCartClick={() => setCartOpen(true)}
          user={user}
          onLogout={logout}
        />
      )}

      {view.screen === "checkout" && (
        <Checkout
          lines={cartLines}
          onBack={() => setCartOpen(true)}
          onPlaceOrder={placeOrder}
          cartCount={cartCount}
          onCartClick={() => setCartOpen(true)}
          user={user}
          onLogout={logout}
        />
      )}

      {view.screen === "orders" && (
        <OrderHistory
          orders={user.role === "admin" ? orders : orders.filter((order) => order.customerEmail === user.email)}
          onBack={() => setView({ screen: "home" })}
          cartCount={cartCount}
          onCartClick={() => setCartOpen(true)}
          onAdminClick={user.role === "admin" ? () => setView({ screen: "admin" }) : undefined}
          onLogout={logout}
          user={user}
        />
      )}

      {view.screen === "admin" && user.role === "admin" && (
        <AdminOrders
          orders={orders}
          products={products}
          onBack={() => setView({ screen: "home" })}
          onMarkBilled={markOrderBilled}
          onCreateOrder={createAdminOrder}
          onProductsClick={() => setView({ screen: "adminProducts" })}
          onHistoryClick={() => setView({ screen: "adminHistory" })}
          onLogout={logout}
          user={user}
          cartCount={cartCount}
          onCartClick={() => setCartOpen(true)}
        />
      )}

      {view.screen === "adminProducts" && user.role === "admin" && (
        <AdminProducts
          products={products}
          categories={categories}
          onBack={() => setView({ screen: "admin" })}
          onEditProduct={(product) => setView({ screen: "editProduct", product })}
          onDeleteProduct={deleteProduct}
          onAddCategory={addCategory}
          onUpdateCategory={updateCategory}
          onDeleteCategory={deleteCategory}
          onAddProduct={() => setView({ screen: "addProduct" })}
          onBillingClick={() => setView({ screen: "admin" })}
          onHistoryClick={() => setView({ screen: "adminHistory" })}
          onLogout={logout}
          user={user}
          cartCount={cartCount}
          onCartClick={() => setCartOpen(true)}
        />
      )}

      {view.screen === "adminHistory" && user.role === "admin" && (
        <AdminPurchaseHistory
          orders={orders}
          onBack={() => setView({ screen: "admin" })}
          onBillingClick={() => setView({ screen: "admin" })}
          onProductsClick={() => setView({ screen: "adminProducts" })}
          cartCount={cartCount}
          onCartClick={() => setCartOpen(true)}
          onLogout={logout}
          user={user}
        />
      )}

      {cartOpen && (
        <Cart
          cart={cart}
          products={products}
          onAdd={addToCart}
          onRemove={removeFromCart}
          onClose={() => setCartOpen(false)}
          onCheckout={() => {
            setCartOpen(false);
            setView({ screen: "checkout" });
          }}
        />
      )}
    </div>
  );
}
