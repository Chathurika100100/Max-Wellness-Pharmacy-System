export type ItemCategory = 'Drug' | 'Cosmetic Item' | 'Diaper' | 'Other';

export interface Item {
  id: string;
  category: ItemCategory;
  brandName: string;
  genericName?: string;
  quantity: number;
  buyingPrice: number;
  sellingPrice: number;
  alertQuantity: number;
}

export interface CartItem extends Item {
  cartQuantity: number;
}

export interface Sale {
  id: string;
  items: CartItem[];
  totalAmount: number;
  totalProfit: number;
  timestamp: string; // ISO date string
}

export interface Log {
  id: string;
  action: 'ADD' | 'RESTORE' | 'RETURN' | 'SALE' | 'EXPENSE' | 'DEPOSIT';
  details: string;
  timestamp: string;
}

export interface PettyCashTransaction {
  id: string;
  type: 'DEPOSIT' | 'EXPENSE';
  amount: number;
  description: string;
  timestamp: string;
}

export interface ReturnRecord {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  reason: 'Expired' | 'Overstock' | 'Damaged';
  timestamp: string;
}