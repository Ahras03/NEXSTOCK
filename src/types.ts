export interface StockLocation {
  id: string;
  location: string;
  quantity: number;
  purchaseDate: string;
  expiryDate: string;
}

export interface Product {
  id: string;
  name: string;
  barcode: string;
  stock: number;
  source: string;
  expiryDate: string;
  stockLocations?: StockLocation[];
}

export interface Source {
  id: string;
  name: string;
  location: string;
}

export interface CustomerProfit {
  id: string;
  name: string;
  profit: number;
}

export interface User {
  id: string;
  username: string;
  password: string;
}

export interface InventoryResponse {
  products: Product[];
  sources: Source[];
  bestCustomers: CustomerProfit[];
  users: User[];
}

export interface PathResult {
  path: string[];
  cost: number;
  time: number;
}

export interface Recommendation {
  type: 'source' | 'customer' | 'path';
  message: string;
}