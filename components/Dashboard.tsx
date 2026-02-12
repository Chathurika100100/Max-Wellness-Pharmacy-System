import React, { useEffect, useState } from 'react';
import { db } from '../services/db';
import { Item, Sale } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const Dashboard: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [allItems, allSales] = await Promise.all([
        db.items.getAll(),
        db.sales.getAll()
      ]);
      setItems(allItems);
      setSales(allSales);
      setLoading(false);
    };
    fetchData();
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(s => s.timestamp.startsWith(today));
  const todayProfit = todaySales.reduce((acc, curr) => acc + curr.totalProfit, 0);
  const totalRevenue = todaySales.reduce((acc, curr) => acc + curr.totalAmount, 0);
  
  const lowStockItems = items.filter(i => i.quantity <= i.alertQuantity);

  // Chart Data: Last 7 days sales
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dailySales = sales.filter(s => s.timestamp.startsWith(dateStr));
    return {
      date: dateStr,
      sales: dailySales.reduce((acc, s) => acc + s.totalAmount, 0)
    };
  }).reverse();

  if (loading) return <div className="p-8 text-center text-gray-500">Loading Dashboard...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Today's Profit</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">LKR {todayProfit.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
              <i className="fas fa-coins text-green-600 dark:text-green-300"></i>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Revenue (Today)</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">LKR {totalRevenue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
              <i className="fas fa-cash-register text-blue-600 dark:text-blue-300"></i>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Low Stock Alerts</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{lowStockItems.length}</p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-900 rounded-full">
              <i className="fas fa-exclamation-triangle text-red-600 dark:text-red-300"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Low Stock Table */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-red-50 dark:bg-red-900/20">
            <h3 className="font-semibold text-red-700 dark:text-red-300 flex items-center gap-2">
              <i className="fas fa-arrow-trend-down"></i> Low Stock Items
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="p-4 text-gray-500 dark:text-gray-400 font-medium">Item</th>
                  <th className="p-4 text-gray-500 dark:text-gray-400 font-medium">Category</th>
                  <th className="p-4 text-gray-500 dark:text-gray-400 font-medium">Quantity</th>
                  <th className="p-4 text-gray-500 dark:text-gray-400 font-medium">Alert At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {lowStockItems.length === 0 ? (
                    <tr><td colSpan={4} className="p-4 text-center text-gray-500">Inventory is healthy.</td></tr>
                ) : (
                    lowStockItems.map(item => (
                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="p-4 font-medium text-gray-800 dark:text-gray-200">
                        {item.brandName} <span className="text-gray-400 text-xs block">{item.genericName}</span>
                        </td>
                        <td className="p-4 text-gray-600 dark:text-gray-400">{item.category}</td>
                        <td className="p-4 text-red-600 font-bold">{item.quantity}</td>
                        <td className="p-4 text-gray-500">{item.alertQuantity}</td>
                    </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sales Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-4">
             <div className="mb-4">
                <h3 className="font-semibold text-gray-700 dark:text-gray-200">Sales Trend (Last 7 Days)</h3>
             </div>
             <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <XAxis dataKey="date" tick={{fontSize: 12}} stroke="#888888" />
                        <YAxis tick={{fontSize: 12}} stroke="#888888" />
                        <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="sales" fill="#0d9488" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;