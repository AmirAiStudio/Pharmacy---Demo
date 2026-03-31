export type Language = 'en' | 'ar';
export type Theme = 'light' | 'dark';

export interface UserData {
  id: string;
  name: string;
  password?: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive';
  avatar?: string;
}

export interface Product {
  id: string;
  name: string;
  barcode: string;
  price: number; // Box price
  stock: number; // Box stock (in boxes)
  expiryDate: string;
  category: string;
  
  // Sub-unit: Strips
  hasStrips?: boolean;
  stripsPerBox?: number;
  stripPrice?: number;
  
  // Sub-unit: Tablets
  hasTablets?: boolean;
  tabletsPerBox?: number;
  tabletPrice?: number;
  
  // Sub-unit: Ampoules
  hasAmpoules?: boolean;
  ampoulesPerBox?: number;
  ampoulePrice?: number;
}

export interface SaleItem {
  productId: string;
  name: string;
  quantity: number;
  unit: 'box' | 'strip' | 'tablet' | 'ampoule';
  price: number;
  total: number;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  total: number;
  discount: number;
  net: number;
  timestamp: string;
  userId: string;
}

export interface MetricCard {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon: any;
  color: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: any;
  path: string;
}
