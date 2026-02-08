
export interface StockReport {
  storeName: string;
  address: string;
  status: 'In Stock' | 'Limited' | 'Out of Stock' | 'Unknown';
  lastChecked: string;
  sourceUrl?: string;
  notes?: string;
  products?: string[];
}

export interface ReleaseInfo {
  setName: string;
  releaseDate: string;
  description: string;
  imageUrl?: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export type AlertType = 'price' | 'stock';

export interface Alert {
  id: string;
  itemName: string;
  type: AlertType;
  targetPrice?: number;
  currentPrice?: number;
  currentStockStatus?: 'In Stock' | 'Out of Stock' | 'Unknown';
  foundStore?: string;
  foundAddress?: string;
  foundProducts?: string[];
  lastChecked?: string;
  status: 'monitoring' | 'triggered';
}

export interface InAppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'release' | 'price' | 'stock';
  isRead: boolean;
}

export interface UserPreferences {
  email: string;
  phone: string;
  emailEnabled: boolean;
  smsEnabled: boolean;
  notifyVendingMachines: boolean;
}

export enum AppTab {
  DASHBOARD = 'dashboard',
  STOCK_SEARCH = 'stock-search',
  RELEASES = 'releases',
  PRICE_ALERTS = 'price-alerts',
  SETTINGS = 'settings'
}
