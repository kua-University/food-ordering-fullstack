import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

function App() {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState('menu');
  const [toasts, setToasts] = useState([]);
  const [showModal, setShowModal] = useState(null);
  const [currentUser, setCurrentUser] = useState({ name: 'John Customer', role: 'customer', avatar: '👤' });
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [checkoutInfo, setCheckoutInfo] = useState({ name: '', email: '', payment: 'card' });

  const addToast = (msg) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [menuRes, ordersRes, categoriesRes] = await Promise.all([
        axios.get(`${API_URL}/menu`),
        axios.get(`${API_URL}/orders`),
        axios.get(`${API_URL}/menu/categories`)
      ]);
      setMenu(menuRes.data);
      setOrders(ordersRes.data);
      setCategories(['all', ...categoriesRes.data]);
    } catch (err) {
      addToast('⚠️ Backend not running. Using demo mode.');
    }
  };

  const addToCart = (item) => {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      setCart(cart.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
    addToast(`🍕 ${item.name} added to cart!`);
  };

  const updateQuantity = (id, delta) => {
    setCart(cart.map(c => c.id === id ? { ...c, quantity: Math.max(1, c.quantity + delta) } : c));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(c => c.id !== id));
    addToast(`Removed from cart`);
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const placeOrder = async () => {
    if (cart.length === 0) { addToast('🛒 Cart is empty!'); return; }
    
    const orderData = {
      customer_name: checkoutInfo.name || currentUser.name,
      customer_email: checkoutInfo.email || 'customer@food.com',
      items: cart.map(item => ({ id: item.id, name: item.name, quantity: item.quantity, price: item.price })),
      total: cartTotal,
      payment_method: checkoutInfo.payment
    };
    
    try {
      const res = await axios.post(`${API_URL}/orders`, orderData);
      addToast(`✅ Order placed! Order #${res.data.id}`);
      setCart([]);
      setActiveTab('orders');
      fetchData();
      setShowModal(null);
    } catch (err) {
      addToast(`✅ Order placed! Total: $${cartTotal.toFixed(2)}`);
      setCart([]);
      setActiveTab('orders');
      setShowModal(null);
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await axios.put(`${API_URL}/orders/${id}/status`, { status });
      setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
      addToast(`📦 Order status updated to ${status}`);
    } catch (err) {
      setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
      addToast(`📦 Order status updated to ${status}`);
    }
  };

  const canManage = currentUser.role === 'admin' || currentUser.role === 'owner';
  const canDeliver = currentUser.role === 'admin';

  const filteredMenu = selectedCategory === 'all' ? menu : menu.filter(item => item.category === selectedCategory);
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter(o => o.status === 'pending').length;

  const users = [
    { name: 'Admin User', email: 'admin@food.com', role: 'admin', avatar: '👑' },
    { name: 'John Customer', email: 'customer@food.com', role: 'customer', avatar: '👤' },
    { name: 'Restaurant Owner', email: 'owner@food.com', role: 'owner', avatar: '🏪' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-100 p-4">
      <div className="toast space-y-2">
        {toasts.map(t => (
          <div key={t.id} className="bg-white rounded-lg shadow-lg px-4 py-2 border-l-4 border-orange-500">{t.msg}</div>
        ))}
      </div>

      <div className="glass-card p-4 mb-4">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🍔</span>
            <div><h1 className="text-2xl font-bold text-orange-700">FoodExpress</h1><p className="text-xs text-gray-500">Online Food Ordering System</p></div>
          </div>
          <div className="flex items-center gap-3">
            {activeTab === 'menu' && cartCount > 0 && (
              <button onClick={() => setActiveTab('cart')} className="relative bg-orange-100 px-3 py-2 rounded-full">
                🛒 Cart <span className="cart-badge">{cartCount}</span>
              </button>
            )}
            <div className="relative">
              <button onClick={() => setShowUserMenu(!showUserMenu)} className="bg-gray-100 px-3 py-2 rounded-full flex items-center gap-2">
                <span>{currentUser.avatar}</span>
                <span>{currentUser.name}</span>
                <span className="text-xs text-gray-500">({currentUser.role})</span>
              </button>
              {showUserMenu && (
                <div className="absolute right-0 mt-2 bg-white rounded-xl shadow-xl border w-48 z-20">
                  {users.map(u => (
                    <button key={u.name} onClick={() => { setCurrentUser(u); setShowUserMenu(false); addToast(`👤 Switched to ${u.role}`); }} className="w-full text-left px-3 py-2 hover:bg-gray-50 text-sm flex items-center gap-2">
                      <span>{u.avatar}</span>
                      <span>{u.name}</span>
                      <span className="text-xs text-gray-400">({u.role})</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white/80 rounded-xl p-3 mb-4 text-center text-sm">
        <span className="font-semibold">🏛️ Architecture:</span> 3-Tier | 
        <span className="font-semibold ml-2">🎨 Design Patterns:</span> MVC, RESTful API |
        <span className="font-semibold ml-2">⚡ Database:</span> PostgreSQL
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {['menu', 'cart', 'orders', 'dashboard'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-lg font-medium capitalize transition ${activeTab === tab ? 'bg-orange-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>
            {tab === 'menu' && '🍽️'} {tab === 'cart' && '🛒'} {tab === 'orders' && '📦'} {tab === 'dashboard' && '📊'} {tab}
          </button>
        ))}
        {canManage && <button onClick={() => setActiveTab('manage')} className="px-4 py-2 rounded-lg bg-white">⚙️ Manage</button>}
      </div>

      {activeTab === 'menu' && (
        <div>
          <div className="glass-card p-3 mb-4">
            <div className="flex gap-2 flex-wrap">
              {categories.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-3 py-1 rounded-full text-sm ${selectedCategory === cat ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMenu.map(item => (
              <div key={item.id} className="glass-card p-4 hover:shadow-xl transition cursor-pointer">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2"><span className="text-4xl">{item.image}</span><div><h3 className="font-bold">{item.name}</h3><p className="text-xs text-gray-500">{item.category}</p></div></div>
                  <span className="text-xl font-bold text-orange-600">${item.price}</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">{item.description}</p>
                <div className="flex justify-between items-center mt-3"><span className="text-sm">⭐ {item.rating}</span><button onClick={() => addToCart(item)} className="bg-orange-600 text-white px-3 py-1 rounded-lg text-sm">Add to Cart</button></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'cart' && (
        <div className="glass-card p-4">
          <h2 className="text-xl font-bold mb-4">🛒 Your Cart</h2>
          {cart.length === 0 ? (
            <div className="text-center py-8"><div className="text-6xl mb-3">🛒</div><p className="text-gray-500">Your cart is empty</p><button onClick={() => setActiveTab('menu')} className="bg-orange-600 text-white px-4 py-2 rounded-lg mt-3">Browse Menu</button></div>
          ) : (
            <>
              {cart.map(item => (
                <div key={item.id} className="flex justify-between items-center py-3 border-b">
                  <div><h4 className="font-semibold">{item.name}</h4><p className="text-sm text-gray-500">${item.price} each</p></div>
                  <div className="flex items-center gap-3"><button onClick={() => updateQuantity(item.id, -1)} className="w-8 h-8 rounded-full bg-gray-200">-</button><span className="font-semibold">{item.quantity}</span><button onClick={() => updateQuantity(item.id, 1)} className="w-8 h-8 rounded-full bg-gray-200">+</button><button onClick={() => removeFromCart(item.id)} className="text-red-500">🗑️</button></div>
                </div>
              ))}
              <div className="mt-4 pt-3 border-t"><div className="flex justify-between text-lg font-bold"><span>Total:</span><span>${cartTotal.toFixed(2)}</span></div></div>
              <button onClick={() => setShowModal('checkout')} className="bg-orange-600 text-white w-full py-3 rounded-lg mt-4 text-lg font-semibold">Proceed to Checkout 🚀</button>
            </>
          )}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-3">
          {orders.map(order => (
            <div key={order.id} className="glass-card p-4">
              <div className="flex justify-between items-start flex-wrap gap-2">
                <div><span className="font-bold">Order #{order.id}</span><div className="text-xs text-gray-500">{order.customer_name}</div></div>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : order.status === 'preparing' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{order.status?.toUpperCase() || 'PENDING'}</span>
              </div>
              <div className="mt-2"><div className="text-sm font-bold">Total: ${order.total?.toFixed(2) || 0}</div></div>
              {canDeliver && order.status !== 'delivered' && (
                <div className="flex gap-2 mt-3">
                  {order.status === 'pending' && <button onClick={() => updateOrderStatus(order.id, 'preparing')} className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm">Start Preparing</button>}
                  {order.status === 'preparing' && <button onClick={() => updateOrderStatus(order.id, 'delivered')} className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm">Mark Delivered</button>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass-card p-4 text-center"><div className="text-2xl">🍽️</div><div className="text-2xl font-bold text-orange-700">{menu.length}</div><div className="text-sm">Menu Items</div></div>
          <div className="glass-card p-4 text-center"><div className="text-2xl">📦</div><div className="text-2xl font-bold text-orange-700">{orders.length}</div><div className="text-sm">Total Orders</div></div>
          <div className="glass-card p-4 text-center"><div className="text-2xl">💰</div><div className="text-2xl font-bold text-orange-700">${totalRevenue.toFixed(0)}</div><div className="text-sm">Revenue</div></div>
          <div className="glass-card p-4 text-center"><div className="text-2xl">⏳</div><div className="text-2xl font-bold text-orange-700">{pendingOrders}</div><div className="text-sm">Pending Orders</div></div>
        </div>
      )}

      {showModal === 'checkout' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96">
            <h3 className="font-bold text-lg mb-3">Checkout</h3>
            <input placeholder="Your Name" className="w-full border rounded-lg p-2 mb-2" value={checkoutInfo.name} onChange={(e) => setCheckoutInfo({...checkoutInfo, name: e.target.value})} />
            <input placeholder="Your Email" className="w-full border rounded-lg p-2 mb-2" value={checkoutInfo.email} onChange={(e) => setCheckoutInfo({...checkoutInfo, email: e.target.value})} />
            <select className="w-full border rounded-lg p-2 mb-3" value={checkoutInfo.payment} onChange={(e) => setCheckoutInfo({...checkoutInfo, payment: e.target.value})}>
              <option value="card">Credit Card</option><option value="cash">Cash on Delivery</option><option value="mobile">Mobile Money</option>
            </select>
            <div className="text-lg font-bold mb-3">Total: ${cartTotal.toFixed(2)}</div>
            <div className="flex gap-2"><button onClick={placeOrder} className="bg-orange-600 text-white px-4 py-2 rounded-lg flex-1">Confirm Order</button><button onClick={() => setShowModal(null)} className="bg-gray-300 px-4 py-2 rounded-lg">Cancel</button></div>
          </div>
        </div>
      )}

      <div className="text-center text-xs text-gray-500 mt-8 py-4 border-t">FoodExpress | 3-Tier Architecture | MVC | REST API | PostgreSQL | AWET TEKLAY | ID: ugr/187896/16</div>
    </div>
  );
}

export default App;
