import { Item, Log, Sale, PettyCashTransaction, ReturnRecord } from '../types';

// Mock DB keys
const KEYS = {
  ITEMS: 'max_wellness_items',
  SALES: 'max_wellness_sales',
  LOGS: 'max_wellness_logs',
  PETTY_CASH: 'max_wellness_petty_cash',
  RETURNS: 'max_wellness_returns',
};

// Helper to simulate delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Generic getter
const get = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

// Generic setter
const set = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const db = {
  items: {
    getAll: async (): Promise<Item[]> => {
      await delay(200);
      return get<Item>(KEYS.ITEMS);
    },
    add: async (item: Item): Promise<void> => {
      await delay(200);
      const items = get<Item>(KEYS.ITEMS);
      items.push(item);
      set(KEYS.ITEMS, items);
      await db.logs.add('ADD', `Added item: ${item.brandName} (${item.category})`);
    },
    update: async (updatedItem: Item): Promise<void> => {
      await delay(100);
      const items = get<Item>(KEYS.ITEMS);
      const index = items.findIndex(i => i.id === updatedItem.id);
      if (index !== -1) {
        items[index] = updatedItem;
        set(KEYS.ITEMS, items);
      }
    },
    reduceStock: async (id: string, qty: number): Promise<void> => {
       const items = get<Item>(KEYS.ITEMS);
       const index = items.findIndex(i => i.id === id);
       if (index !== -1) {
         items[index].quantity = Math.max(0, items[index].quantity - qty);
         set(KEYS.ITEMS, items);
       }
    }
  },
  sales: {
    getAll: async (): Promise<Sale[]> => {
      await delay(200);
      return get<Sale>(KEYS.SALES);
    },
    add: async (sale: Sale): Promise<void> => {
      await delay(300);
      const sales = get<Sale>(KEYS.SALES);
      sales.push(sale);
      set(KEYS.SALES, sales);
      await db.logs.add('SALE', `Sold ${sale.items.length} items for LKR ${sale.totalAmount}`);
    }
  },
  logs: {
    getAll: async (): Promise<Log[]> => {
      await delay(200);
      return get<Log>(KEYS.LOGS).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    },
    add: async (action: Log['action'], details: string) => {
      const logs = get<Log>(KEYS.LOGS);
      logs.push({
        id: crypto.randomUUID(),
        action,
        details,
        timestamp: new Date().toISOString()
      });
      set(KEYS.LOGS, logs);
    }
  },
  pettyCash: {
    getAll: async (): Promise<PettyCashTransaction[]> => {
      await delay(200);
      return get<PettyCashTransaction>(KEYS.PETTY_CASH);
    },
    add: async (tx: PettyCashTransaction) => {
      await delay(200);
      const txs = get<PettyCashTransaction>(KEYS.PETTY_CASH);
      txs.push(tx);
      set(KEYS.PETTY_CASH, txs);
      await db.logs.add(tx.type, `${tx.type === 'DEPOSIT' ? 'Added' : 'Spent'} LKR ${tx.amount} for ${tx.description}`);
    }
  },
  returns: {
      add: async(record: ReturnRecord) => {
          await delay(200);
          const returns = get<ReturnRecord>(KEYS.RETURNS);
          returns.push(record);
          set(KEYS.RETURNS, returns);
          await db.logs.add('RETURN', `Returned ${record.quantity} of ${record.itemName} due to ${record.reason}`);
      }
  }
};