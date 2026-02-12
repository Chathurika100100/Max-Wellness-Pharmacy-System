import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Item, ItemCategory } from '../types';

const Inventory: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [view, setView] = useState<'LIST' | 'ADD' | 'RESTORE' | 'RETURN'>('LIST');
  const [searchTerm, setSearchTerm] = useState('');

  // Form States
  const [newItem, setNewItem] = useState<Partial<Item>>({ category: 'Drug' });
  const [selectedItemForAction, setSelectedItemForAction] = useState<Item | null>(null);
  const [actionQuantity, setActionQuantity] = useState<number>(0);
  const [returnReason, setReturnReason] = useState<'Expired' | 'Overstock' | 'Damaged'>('Expired');

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    const data = await db.items.getAll();
    setItems(data);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.brandName || !newItem.buyingPrice || !newItem.sellingPrice) return;
    
    const item: Item = {
      id: crypto.randomUUID(),
      category: newItem.category as ItemCategory,
      brandName: newItem.brandName,
      genericName: newItem.genericName || '',
      quantity: Number(newItem.quantity) || 0,
      buyingPrice: Number(newItem.buyingPrice),
      sellingPrice: Number(newItem.sellingPrice),
      alertQuantity: Number(newItem.alertQuantity) || 10
    };

    await db.items.add(item);
    await loadItems();
    setView('LIST');
    setNewItem({ category: 'Drug' });
  };

  const handleRestore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForAction) return;
    
    const updated = {
        ...selectedItemForAction,
        quantity: selectedItemForAction.quantity + Number(actionQuantity)
    };
    
    await db.items.update(updated);
    await db.logs.add('RESTORE', `Restored ${actionQuantity} units of ${updated.brandName}`);
    await loadItems();
    setView('LIST');
    setSelectedItemForAction(null);
    setActionQuantity(0);
  };

  const handleReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForAction) return;

    const qty = Number(actionQuantity);
    if (qty > selectedItemForAction.quantity) {
        alert("Cannot return more than current stock!");
        return;
    }

    const updated = {
        ...selectedItemForAction,
        quantity: selectedItemForAction.quantity - qty
    };

    await db.items.update(updated);
    await db.returns.add({
        id: crypto.randomUUID(),
        itemId: selectedItemForAction.id,
        itemName: selectedItemForAction.brandName,
        quantity: qty,
        reason: returnReason,
        timestamp: new Date().toISOString()
    });

    await loadItems();
    setView('LIST');
    setSelectedItemForAction(null);
    setActionQuantity(0);
  };

  const filteredItems = items.filter(i => 
    i.brandName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.genericName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Inventory</h2>
        <div className="flex gap-2">
            <button onClick={() => setView('ADD')} className="bg-medical-600 hover:bg-medical-700 text-white px-4 py-2 rounded-lg transition">
                <i className="fas fa-plus mr-2"></i> Add Item
            </button>
            <button onClick={() => setView('LIST')} className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg dark:bg-gray-700 dark:text-gray-200 transition">
                <i className="fas fa-list mr-2"></i> List
            </button>
        </div>
      </div>

      {view === 'LIST' && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
            <div className="mb-4 relative">
                <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
                <input 
                    type="text" 
                    placeholder="Search by Brand or Generic Name..." 
                    className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                        <tr>
                            <th className="p-3">Name</th>
                            <th className="p-3">Category</th>
                            <th className="p-3">Stock</th>
                            <th className="p-3">Buy Price</th>
                            <th className="p-3">Sell Price</th>
                            <th className="p-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {filteredItems.map(item => (
                            <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                <td className="p-3 dark:text-gray-200">
                                    <div className="font-bold">{item.brandName}</div>
                                    <div className="text-xs text-gray-500">{item.genericName}</div>
                                </td>
                                <td className="p-3 dark:text-gray-300">{item.category}</td>
                                <td className={`p-3 font-bold ${item.quantity <= item.alertQuantity ? 'text-red-500' : 'text-green-600'}`}>
                                    {item.quantity}
                                </td>
                                <td className="p-3 dark:text-gray-300">LKR {item.buyingPrice}</td>
                                <td className="p-3 dark:text-gray-300">LKR {item.sellingPrice}</td>
                                <td className="p-3 flex gap-2">
                                    <button 
                                        onClick={() => { setSelectedItemForAction(item); setView('RESTORE'); }}
                                        title="Restore Stock"
                                        className="p-2 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
                                    >
                                        <i className="fas fa-boxes"></i>
                                    </button>
                                    <button 
                                        onClick={() => { setSelectedItemForAction(item); setView('RETURN'); }}
                                        title="Return Item"
                                        className="p-2 bg-red-100 text-red-600 rounded hover:bg-red-200"
                                    >
                                        <i className="fas fa-undo"></i>
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {view === 'ADD' && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-bold mb-4 dark:text-white">Add New Item</h3>
            <form onSubmit={handleAddItem} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                    <select 
                        className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        value={newItem.category}
                        onChange={(e) => setNewItem({...newItem, category: e.target.value as ItemCategory})}
                    >
                        <option value="Drug">Drug</option>
                        <option value="Cosmetic Item">Cosmetic Item</option>
                        <option value="Diaper">Diaper</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                {newItem.category === 'Drug' && (
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Generic Name</label>
                        <input 
                            type="text" 
                            required 
                            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            value={newItem.genericName || ''}
                            onChange={(e) => setNewItem({...newItem, genericName: e.target.value})}
                        />
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Brand Name / Item Name</label>
                    <input 
                        type="text" 
                        required 
                        className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        value={newItem.brandName || ''}
                        onChange={(e) => setNewItem({...newItem, brandName: e.target.value})}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Buying Price (LKR)</label>
                        <input 
                            type="number" 
                            required 
                            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            value={newItem.buyingPrice || ''}
                            onChange={(e) => setNewItem({...newItem, buyingPrice: Number(e.target.value)})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Selling Price (LKR)</label>
                        <input 
                            type="number" 
                            required 
                            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            value={newItem.sellingPrice || ''}
                            onChange={(e) => setNewItem({...newItem, sellingPrice: Number(e.target.value)})}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Initial Quantity</label>
                        <input 
                            type="number" 
                            required 
                            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            value={newItem.quantity || ''}
                            onChange={(e) => setNewItem({...newItem, quantity: Number(e.target.value)})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Low Stock Alert Level</label>
                        <input 
                            type="number" 
                            required 
                            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            value={newItem.alertQuantity || 10}
                            onChange={(e) => setNewItem({...newItem, alertQuantity: Number(e.target.value)})}
                        />
                    </div>
                </div>

                <button type="submit" className="w-full bg-medical-600 text-white py-2 rounded hover:bg-medical-700">Add Item</button>
            </form>
        </div>
      )}

      {view === 'RESTORE' && selectedItemForAction && (
          <div className="max-w-md mx-auto bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
              <h3 className="text-xl font-bold mb-2 dark:text-white">Restore Stock: {selectedItemForAction.brandName}</h3>
              <p className="text-sm text-gray-500 mb-4">Current Stock: {selectedItemForAction.quantity}</p>
              <form onSubmit={handleRestore}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantity to Add</label>
                  <input 
                      type="number"
                      required
                      min="1"
                      className="w-full p-2 border rounded mb-4 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      value={actionQuantity}
                      onChange={e => setActionQuantity(Number(e.target.value))}
                  />
                  <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Update Stock</button>
              </form>
          </div>
      )}

      {view === 'RETURN' && selectedItemForAction && (
          <div className="max-w-md mx-auto bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
              <h3 className="text-xl font-bold mb-2 dark:text-white">Return Item: {selectedItemForAction.brandName}</h3>
              <p className="text-sm text-gray-500 mb-4">Current Stock: {selectedItemForAction.quantity}</p>
              <form onSubmit={handleReturn} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantity to Return</label>
                    <input 
                        type="number"
                        required
                        min="1"
                        max={selectedItemForAction.quantity}
                        className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        value={actionQuantity}
                        onChange={e => setActionQuantity(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reason</label>
                    <select 
                        className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        value={returnReason}
                        onChange={(e: any) => setReturnReason(e.target.value)}
                    >
                        <option value="Expired">Expired</option>
                        <option value="Overstock">Overstock</option>
                        <option value="Damaged">Damaged</option>
                    </select>
                  </div>
                  <button type="submit" className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700">Process Return</button>
              </form>
          </div>
      )}
    </div>
  );
};

export default Inventory;