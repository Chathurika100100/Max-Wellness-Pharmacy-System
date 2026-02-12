import React, { useEffect, useState } from 'react';
import { db } from '../services/db';
import { PettyCashTransaction } from '../types';

const PettyCash: React.FC = () => {
  const [transactions, setTransactions] = useState<PettyCashTransaction[]>([]);
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [type, setType] = useState<'DEPOSIT' | 'EXPENSE'>('EXPENSE');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await db.pettyCash.getAll();
    setTransactions(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !reason) return;

    await db.pettyCash.add({
        id: crypto.randomUUID(),
        type,
        amount: Number(amount),
        description: reason,
        timestamp: new Date().toISOString()
    });
    
    setAmount('');
    setReason('');
    loadData();
  };

  const totalDeposits = transactions.filter(t => t.type === 'DEPOSIT').reduce((a, b) => a + b.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'EXPENSE').reduce((a, b) => a + b.amount, 0);
  const balance = totalDeposits - totalExpenses;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
       <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Petty Cash Management</h2>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-500 text-white p-6 rounded-xl shadow-lg">
                <p className="text-blue-100">Remaining Balance</p>
                <p className="text-3xl font-bold">LKR {balance.toLocaleString()}</p>
            </div>
            <div className="bg-green-500 text-white p-6 rounded-xl shadow-lg">
                <p className="text-green-100">Total Added (Month)</p>
                <p className="text-3xl font-bold">LKR {totalDeposits.toLocaleString()}</p>
            </div>
            <div className="bg-red-500 text-white p-6 rounded-xl shadow-lg">
                <p className="text-red-100">Total Spent</p>
                <p className="text-3xl font-bold">LKR {totalExpenses.toLocaleString()}</p>
            </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border border-gray-100 dark:border-gray-700 h-fit">
                <h3 className="text-xl font-bold mb-4 dark:text-white">New Transaction</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="type" checked={type === 'EXPENSE'} onChange={() => setType('EXPENSE')} />
                            <span className="text-red-600 font-bold">Expense</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="type" checked={type === 'DEPOSIT'} onChange={() => setType('DEPOSIT')} />
                            <span className="text-green-600 font-bold">Add Cash</span>
                        </label>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount (LKR)</label>
                        <input 
                            type="number"
                            required
                            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                        <input 
                            type="text"
                            required
                            placeholder={type === 'EXPENSE' ? 'e.g., Tea, Transport' : 'e.g., Monthly Allowance'}
                            className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                        />
                    </div>

                    <button className={`w-full py-2 rounded text-white font-bold ${type === 'EXPENSE' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}>
                        {type === 'EXPENSE' ? 'Record Expense' : 'Add Cash'}
                    </button>
                </form>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border border-gray-100 dark:border-gray-700">
                <h3 className="text-xl font-bold mb-4 dark:text-white">Recent Transactions</h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                    {transactions.slice().reverse().map(t => (
                        <div key={t.id} className="flex justify-between items-center p-3 border-b dark:border-gray-700 last:border-0">
                            <div>
                                <p className="font-bold dark:text-gray-200">{t.description}</p>
                                <p className="text-xs text-gray-500">{new Date(t.timestamp).toLocaleDateString()}</p>
                            </div>
                            <span className={`font-bold ${t.type === 'DEPOSIT' ? 'text-green-600' : 'text-red-600'}`}>
                                {t.type === 'DEPOSIT' ? '+' : '-'} LKR {t.amount}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
       </div>
    </div>
  );
};

export default PettyCash;