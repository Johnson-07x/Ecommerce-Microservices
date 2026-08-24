import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Warehouse, CheckCircle, XCircle } from 'lucide-react';
import Modal from '../components/Modal';
import { getAllInventory, createInventory, updateInventory, deleteInventory } from '../api';
import type { InventoryItem, InventoryRequest } from '../types';

const empty: InventoryRequest = { skuCode: '', quantity: 0 };

export default function Inventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [selected, setSelected] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState<InventoryRequest>(empty);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const load = () => getAllInventory().then(r => setItems(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const openAdd = () => { setForm(empty); setModal('add'); };
  const openEdit = (item: InventoryItem) => {
    setSelected(item);
    setForm({ skuCode: item.skuCode, quantity: item.quantity });
    setModal('edit');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal === 'add') await createInventory(form);
      else if (modal === 'edit' && selected?.id) await updateInventory(selected.id, form);
      await load();
      setModal(null);
      showToast(modal === 'add' ? 'Stock item added!' : 'Stock updated!');
    } catch { showToast('Something went wrong.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id?: number) => {
    if (!id || !confirm('Remove this inventory item?')) return;
    await deleteInventory(id);
    await load();
    showToast('Item removed.');
  };

  const filtered = items.filter(i => i.skuCode.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-slate-800 text-white text-sm px-4 py-2.5 rounded-xl shadow-lg">
          {toast}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Inventory</h1>
          <p className="text-slate-500 text-sm mt-1">
            {items.filter(i => i.inStock).length} in stock · {items.filter(i => !i.inStock).length} out of stock
          </p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
          <Plus size={16} /> Add Stock
        </button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by SKU code..."
          className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 py-16 flex flex-col items-center gap-3 text-slate-400">
          <Warehouse size={40} className="opacity-30" />
          <p className="text-sm">No inventory items</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-6 py-3.5 font-semibold text-slate-500">SKU Code</th>
                <th className="text-center px-6 py-3.5 font-semibold text-slate-500">Status</th>
                <th className="text-right px-6 py-3.5 font-semibold text-slate-500">Quantity</th>
                <th className="px-6 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((item, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-medium text-slate-800 font-mono">{item.skuCode}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {item.inStock ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full text-xs font-medium">
                        <CheckCircle size={12} /> In Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full text-xs font-medium">
                        <XCircle size={12} /> Out of Stock
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`text-lg font-bold ${item.quantity > 10 ? 'text-emerald-600' : item.quantity > 0 ? 'text-amber-500' : 'text-rose-500'}`}>
                      {item.quantity ?? 0}
                    </span>
                    <span className="text-slate-400 text-xs ml-1">units</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-violet-50 text-slate-400 hover:text-violet-600 transition-colors"><Pencil size={15} /></button>
                      <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal === 'add' ? 'Add Inventory Item' : 'Update Stock'} onClose={() => setModal(null)}>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">SKU Code</label>
              <input value={form.skuCode} onChange={e => setForm({ ...form, skuCode: e.target.value })}
                disabled={modal === 'edit'}
                className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:bg-slate-50 disabled:text-slate-500 font-mono" placeholder="e.g. iphone_15" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Quantity</label>
              <input type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: parseInt(e.target.value) || 0 })}
                className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500" placeholder="0" />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 border border-slate-200 text-slate-600 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 bg-violet-600 hover:bg-violet-700 text-white py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-50">
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
