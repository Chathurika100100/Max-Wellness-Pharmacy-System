import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Item, CartItem, Sale as SaleType } from '../types';

const Sale: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState<Item[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    db.items.getAll().then(setItems);
  }, []);

  useEffect(() => {
    if (searchTerm.length > 0) {
      const results = items.filter(i => 
        (i.brandName.toLowerCase().includes(searchTerm.toLowerCase()) || 
         i.genericName?.toLowerCase().includes(searchTerm.toLowerCase())) &&
        i.quantity > 0
      );
      setSuggestions(results);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [searchTerm, items]);

  const addToCart = (item: Item) => {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      if (existing.cartQuantity < item.quantity) {
        setCart(cart.map(c => c.id === item.id ? { ...c, cartQuantity: c.cartQuantity + 1 } : c));
      } else {
        alert("Not enough stock!");
      }
    } else {
      setCart([...cart, { ...item, cartQuantity: 1 }]);
    }
    setSearchTerm('');
    setShowSuggestions(false);
  };

  const updateCartQty = (id: string, qty: number) => {
    if (qty < 1) {
        setCart(cart.filter(c => c.id !== id));
        return;
    }
    const item = items.find(i => i.id === id);
    if (item && qty <= item.quantity) {
        setCart(cart.map(c => c.id === id ? { ...c, cartQuantity: qty } : c));
    } else {
        alert("Not enough stock!");
    }
  };

  const totalAmount = cart.reduce((acc, item) => acc + (item.sellingPrice * item.cartQuantity), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    if (!window.confirm(`Confirm sale of LKR ${totalAmount}?`)) return;

    const totalProfit = cart.reduce((acc, item) => acc + ((item.sellingPrice - item.buyingPrice) * item.cartQuantity), 0);

    const sale: SaleType = {
        id: crypto.randomUUID(),
        items: cart,
        totalAmount,
        totalProfit,
        timestamp: new Date().toISOString()
    };

    // Update DB
    await db.sales.add(sale);
    for (const item of cart) {
        await db.items.reduceStock(item.id, item.cartQuantity);
    }

    // Refresh items and clear cart
    await db.items.getAll().then(setItems);
    setCart([]);
    alert("Sale Recorded Successfully!");
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)]">
      {/* Left: Product Search */}
      <div className="lg:w-2/3 space-y-4">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">New Sale</h2>
        <div className="relative">
            <input 
                type="text"
                placeholder="Search Medicine by Brand or Generic Name..."
                className="w-full p-4 text-lg border rounded-xl shadow-sm focus:ring-2 focus:ring-medical-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                autoFocus
            />
            {showSuggestions && (
                <div className="absolute z-10 w-full bg-white dark:bg-gray-800 mt-2 rounded-xl shadow-xl max-h-96 overflow-y-auto border border-gray-100 dark:border-gray-700">
                    {suggestions.length === 0 ? (
                        <div className="p-4 text-gray-500">No items found in stock.</div>
                    ) : (
                        suggestions.map(item => (
                            <div 
                                key={item.id}
                                onClick={() => addToCart(item)}
                                className="p-4 hover:bg-medical-50 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-50 dark:border-gray-700 last:border-0"
                            >
                                <div className="flex justify-between">
                                    <span className="font-bold text-gray-800 dark:text-white">{item.brandName}</span>
                                    <span className="font-bold text-medical-600">LKR {item.sellingPrice}</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-500">
                                    <span>{item.genericName}</span>
                                    <span>Stock: {item.quantity}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
        
        {/* Placeholder for scanning or grid if needed later */}
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-8 text-center text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-700">
            <i className="fas fa-barcode text-4xl mb-2"></i>
            <p>Search for items above to add to cart.</p>
        </div>
      </div>

      {/* Right: Cart */}
      <div className="lg:w-1/3 bg-white dark:bg-gray-800 rounded-xl shadow-xl flex flex-col border border-gray-100 dark:border-gray-700">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-medical-50 dark:bg-gray-900/50">
            <h3 className="font-bold text-lg text-gray-800 dark:text-white"><i className="fas fa-shopping-cart mr-2"></i> Current Bill</h3>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {cart.length === 0 && (
                <p className="text-center text-gray-400 mt-10">Cart is empty.</p>
            )}
            {cart.map(item => (
                <div key={item.id} className="flex justify-between items-center bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                    <div className="flex-1">
                        <div className="font-semibold text-gray-800 dark:text-white">{item.brandName}</div>
                        <div className="text-xs text-gray-500">LKR {item.sellingPrice} each</div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={() => updateCartQty(item.id, item.cartQuantity - 1)} className="text-red-500 hover:bg-red-50 rounded-full w-6 h-6 flex items-center justify-center">-</button>
                        <span className="font-bold w-6 text-center dark:text-white">{item.cartQuantity}</span>
                        <button onClick={() => updateCartQty(item.id, item.cartQuantity + 1)} className="text-green-500 hover:bg-green-50 rounded-full w-6 h-6 flex items-center justify-center">+</button>
                    </div>
                    <div className="w-20 text-right font-bold text-gray-800 dark:text-white">
                        {(item.sellingPrice * item.cartQuantity).toFixed(0)}
                    </div>
                </div>
            ))}
        </div>

        <div className="p-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 rounded-b-xl">
            <div className="flex justify-between mb-4 text-xl font-bold text-gray-800 dark:text-white">
                <span>Total</span>
                <span>LKR {totalAmount.toLocaleString()}</span>
            </div>
            <button 
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className="w-full bg-medical-600 hover:bg-medical-700 disabled:bg-gray-400 text-white py-4 rounded-xl font-bold text-lg shadow-lg transition transform active:scale-95"
            >
                Checkout <i className="fas fa-check ml-2"></i>
            </button>
        </div>
      </div>
    </div>
  );
};

export default Sale;