import { useEffect, useState } from 'react';
import { Package, Warehouse, ShoppingCart, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import StatCard from '../components/StatCard';
import { getProducts, getAllInventory, getOrders } from '../api';
import type { Product, InventoryItem, Order } from '../types';

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getProducts(), getAllInventory(), getOrders()])
      .then(([p, inv, o]) => {
        setProducts(p.data);
        setInventory(inv.data);
        setOrders(o.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const inStock = inventory.filter(i => i.inStock).length;
  const outOfStock = inventory.filter(i => !i.inStock).length;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Products"   value={products.length}  icon={Package}      color="bg-blue-500"   sub="Listed in catalog" />
        <StatCard label="Inventory Items"  value={inventory.length} icon={Warehouse}    color="bg-violet-500" sub={`${inStock} SKUs in stock`} />
        <StatCard label="Total Orders"     value={orders.length}    icon={ShoppingCart} color="bg-emerald-500" sub="All time orders" />
        <StatCard label="Out of Stock"     value={outOfStock}       icon={TrendingUp}   color="bg-rose-500"   sub="Need restocking" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Recent Orders</h2>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{orders.length} total</span>
          </div>
          <div className="divide-y divide-slate-50">
            {orders.slice(-5).reverse().map(order => (
              <div key={order.id} className="px-6 py-3 flex items-start justify-between gap-4 hover:bg-slate-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-slate-700">#{order.orderNumber.slice(0, 8)}…</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {order.orderLineItemsList.map(i => `${i.skuCode} ×${i.quantity}`).join(', ')}
                  </p>
                </div>
                <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full shrink-0 font-medium">Placed</span>
              </div>
            ))}
            {orders.length === 0 && (
              <p className="px-6 py-8 text-center text-slate-400 text-sm">No orders yet</p>
            )}
          </div>
        </div>

        {/* Inventory Status */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Inventory Status</h2>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{inventory.length} SKUs</span>
          </div>
          <div className="divide-y divide-slate-50">
            {inventory.slice(0, 6).map((item, i) => (
              <div key={i} className="px-6 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  {item.inStock
                    ? <CheckCircle size={16} className="text-emerald-500 shrink-0" />
                    : <AlertTriangle size={16} className="text-rose-500 shrink-0" />
                  }
                  <span className="text-sm font-medium text-slate-700">{item.skuCode}</span>
                </div>
                <span className={`text-sm font-semibold ${item.inStock ? 'text-emerald-600' : 'text-rose-500'}`}>
                  {item.quantity ?? 0} units
                </span>
              </div>
            ))}
            {inventory.length === 0 && (
              <p className="px-6 py-8 text-center text-slate-400 text-sm">No inventory data</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
