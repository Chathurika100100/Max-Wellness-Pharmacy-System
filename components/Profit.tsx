import React, { useEffect, useState } from 'react';
import { db } from '../services/db';
import { Sale } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Profit: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  
  useEffect(() => {
    db.sales.getAll().then(setSales);
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(s => s.timestamp.startsWith(today));
  const todayProfit = todaySales.reduce((acc, curr) => acc + curr.totalProfit, 0);

  // Group sales by day
  const salesByDay = sales.reduce((acc: any, sale) => {
    const date = sale.timestamp.split('T')[0];
    if (!acc[date]) acc[date] = 0;
    acc[date] += sale.totalProfit;
    return acc;
  }, {});

  const chartData = Object.keys(salesByDay).map(date => ({
    date,
    profit: salesByDay[date]
  })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const handleEndDay = async () => {
    if (window.confirm(`Are you sure you want to end the day? Total profit: LKR ${todayProfit}`)) {
        await db.logs.add('SALE', `*** DAY ENDED *** Total Profit: LKR ${todayProfit}`);
        alert("Day ended successfully. Record saved to history.");
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Profit & Analytics</h2>

      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-8 text-white shadow-lg flex justify-between items-center">
        <div>
            <p className="text-emerald-100 font-medium mb-1">Today's Total Profit</p>
            <h1 className="text-5xl font-bold">LKR {todayProfit.toLocaleString()}</h1>
        </div>
        <button 
            onClick={handleEndDay}
            className="bg-white text-emerald-600 px-6 py-3 rounded-lg font-bold hover:bg-emerald-50 shadow-md transition"
        >
            <i className="fas fa-stopwatch mr-2"></i> End Day
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
         <h3 className="text-xl font-bold mb-6 text-gray-800 dark:text-white">Profit History</h3>
         <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="date" stroke="#888888" />
                    <YAxis stroke="#888888" />
                    <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3} dot={{r: 4}} />
                </LineChart>
            </ResponsiveContainer>
         </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
          <h3 className="font-bold mb-4 dark:text-white">Detailed Daily Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                        <th className="p-3 text-gray-500 dark:text-gray-400">Date</th>
                        <th className="p-3 text-gray-500 dark:text-gray-400">Total Profit</th>
                        <th className="p-3 text-gray-500 dark:text-gray-400">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {chartData.reverse().map((day, i) => (
                        <tr key={i} className="dark:text-gray-200">
                            <td className="p-3">{day.date}</td>
                            <td className="p-3 font-bold text-green-600">LKR {day.profit.toLocaleString()}</td>
                            <td className="p-3"><span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Recorded</span></td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
      </div>
    </div>
  );
};

export default Profit;