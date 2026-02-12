import React, { useEffect, useState } from 'react';
import { db } from '../services/db';
import { Log } from '../types';

const History: React.FC = () => {
  const [logs, setLogs] = useState<Log[]>([]);

  useEffect(() => {
    db.logs.getAll().then(setLogs);
  }, []);

  const getIcon = (action: Log['action']) => {
    switch(action) {
        case 'ADD': return 'fa-plus-circle text-blue-500';
        case 'SALE': return 'fa-shopping-bag text-green-500';
        case 'RETURN': return 'fa-undo text-red-500';
        case 'RESTORE': return 'fa-boxes text-indigo-500';
        case 'EXPENSE': return 'fa-money-bill-wave text-orange-500';
        default: return 'fa-info-circle text-gray-500';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Activity History</h2>
      
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700">
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {logs.map(log => (
                  <div key={log.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition flex items-start gap-4">
                      <div className="mt-1">
                          <i className={`fas ${getIcon(log.action)} text-xl w-8 text-center`}></i>
                      </div>
                      <div className="flex-1">
                          <p className="text-gray-800 dark:text-gray-200 font-medium">{log.details}</p>
                          <div className="flex gap-2 text-xs text-gray-500 mt-1">
                             <span className="font-bold bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">{log.action}</span>
                             <span>{new Date(log.timestamp).toLocaleString()}</span>
                          </div>
                      </div>
                  </div>
              ))}
              {logs.length === 0 && <div className="p-8 text-center text-gray-500">No history available.</div>}
          </div>
      </div>
    </div>
  );
};

export default History;