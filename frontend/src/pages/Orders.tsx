import { useEffect, useState } from 'react';
import { Plus, Trash2, ShoppingCart, ChevronDown, ChevronUp, X } from 'lucide-react';
import Modal from '../components/Modal';
import { getOrders, placeOrder, deleteOrder, getAllInventory } from '../api';
import type { Order, OrderLineItemsDto, InventoryItem } from '../types';

const emptyLine = (): OrderLineItemsDto => ({ skuCode: '', price: 0, quantity: 1 });

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [lines, setLines] = useState<OrderLineItemsDto[]>([emptyLine()]);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [expanded, setExpanded] = useState<number | null>(null);

  const load = () =>
    Promise.all([getOrders(), getAllInventory()])
      .then(([o, inv]) => { setOrders(o.data); setInventory(inv.data); })
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast(msg); setToastType(type);
    setTimeout(() => setToast(''), 3500);
  };

  const addLine = () => setLines([...lines, emptyLine()]);
  const removeLine = (i: number) => setLines(lines.filter((_, idx) => idx !== i));
  const updateLine = (i: number, field: keyof OrderLineItemsDto, val: string | number) =>
    setLines(lines.map((l, idx) => idx === i ? { ...l, [field]: val } : l));

  const handlePlace = async () => {
    if (lines.some(l => !l.skuCode)) return showToast('Fill in all SKU codes.', 'error');
    setSaving(true);
    try {
      const res = await placeOrder({ orderLineItemsDtoList: lines });
      const msg = typeof res.data === 'string' ? res.data : 'Order placed!';
      if (msg.toLowerCase().includes('unavailable')) {
        showToast(msg, 'error');
      } else {
        showToast(msg, 'success');
        setShowModal(false);
        setLines([emptyLine()]);
        await load();
      }
    } catch { showToast('Failed to place order.', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this order?')) return;
    await deleteOrder(id);
    await load();
    showToast('Order deleted.');
  };

  const inStockSkus = new Set(inventory.filter(i => i.inStock).map(i => i.skuCode));

  return (
    <div className="space-y-6">
      {toast && (
        <div className={`fixed top-5 right-5 z-50 text-white text-sm px-4 py-2.5 rounded-xl shadow-lg ${toastType === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          {toast}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Orders</h1>
          <p className="text-slate-500 text-sm mt-1">{orders.length} total orders placed</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
          <Plus size={16} /> Place Order
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 py-16 flex flex-col items-center gap-3 text-slate-400">
          <ShoppingCart size={40} className="opacity-30" />
          <p className="text-sm">No orders yet. Place your first order!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {[...orders].reverse().map(order => (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                    <ShoppingCart size={16} className="text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 font-mono text-sm">#{order.orderNumber.slice(0, 8).toUpperCase()}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{order.orderLineItemsList.length} item(s)</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-800">
                    ${order.orderLineItemsList.reduce((s, l) => s + l.price * l.quantity, 0).toFixed(2)}
                  </span>
                  <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-medium">Placed</span>
                  <button onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
                    {expanded === order.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  <button onClick={() => handleDelete(order.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              {expanded === order.id && (
                <div className="border-t border-slate-100 px-6 py-4 bg-slate-50">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-slate-500 text-xs uppercase tracking-wide">
                        <th className="pb-2 font-semibold">SKU</th>
                        <th className="pb-2 font-semibold text-right">Qty</th>
                        <th className="pb-2 font-semibold text-right">Price</th>
                        <th className="pb-2 font-semibold text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {order.orderLineItemsList.map((line, i) => (
                        <tr key={i}>
                          <td className="py-2 font-mono text-slate-700">{line.skuCode}</td>
                          <td className="py-2 text-right text-slate-600">{line.quantity}</td>
                          <td className="py-2 text-right text-slate-600">${Number(line.price).toFixed(2)}</td>
                          <td className="py-2 text-right font-semibold text-slate-800">${(line.price * line.quantity).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="Place New Order" onClose={() => { setShowModal(false); setLines([emptyLine()]); }}>
          <div className="space-y-4">
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {lines.map((line, i) => (
                <div key={i} className="bg-slate-50 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Item {i + 1}</span>
                    {lines.length > 1 && (
                      <button onClick={() => removeLine(i)} className="text-slate-400 hover:text-rose-500 transition-colors"><X size={14} /></button>
                    )}
                  </div>
                  <select value={line.skuCode} onChange={e => updateLine(i, 'skuCode', e.target.value)}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono">
                    <option value="">Select SKU…</option>
                    {[...new Set(inventory.map(inv => inv.skuCode))].map(sku => (
                      <option key={sku} value={sku} disabled={!inStockSkus.has(sku)}>
                        {sku}{!inStockSkus.has(sku) ? ' (out of stock)' : ''}
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs text-slate-500">Price ($)</label>
                      <input type="number" step="0.01" value={line.price} onChange={e => updateLine(i, 'price', parseFloat(e.target.value) || 0)}
                        className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 mt-0.5" placeholder="0.00" />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500">Quantity</label>
                      <input type="number" min="1" value={line.quantity} onChange={e => updateLine(i, 'quantity', parseInt(e.target.value) || 1)}
                        className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 mt-0.5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button onClick={addLine} className="w-full border-2 border-dashed border-slate-200 text-slate-500 hover:border-emerald-400 hover:text-emerald-600 py-2 rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-1.5">
              <Plus size={14} /> Add Item
            </button>

            <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-sm">
              <span className="text-slate-500 font-medium">Total</span>
              <span className="font-bold text-slate-800 text-lg">
                ${lines.reduce((s, l) => s + (l.price || 0) * (l.quantity || 0), 0).toFixed(2)}
              </span>
            </div>

            <div className="flex gap-3">
              <button onClick={() => { setShowModal(false); setLines([emptyLine()]); }} className="flex-1 border border-slate-200 text-slate-600 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">Cancel</button>
              <button onClick={handlePlace} disabled={saving} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50">
                {saving ? 'Placing…' : 'Place Order'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
