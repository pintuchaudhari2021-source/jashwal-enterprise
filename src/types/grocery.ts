export type GroceryCategory =
  | 'Staples & Grains'
  | 'Oils & Spices'
  | 'Dairy & Bakery'
  | 'Snacks & Beverages'
  | 'Dry Fruits'
  | 'Household & Personal Care';

export const GROCERY_CATEGORIES: GroceryCategory[] = [
  'Staples & Grains',
  'Oils & Spices',
  'Dairy & Bakery',
  'Snacks & Beverages',
  'Dry Fruits',
  'Household & Personal Care',
];

export interface Product {
  id: string;
  name: string;
  packSize: string;
  price: number;
  mrp: number;
  category: GroceryCategory;
  image: string;
  badge?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type FulfillmentMode = 'Home Delivery' | 'Counter Pickup';

export type OrderStatus = 'Pending Verification' | 'Order Confirmed' | 'Completed' | 'Cancelled';

export interface OrderLineItem {
  id: string;
  name: string;
  packSize: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface GroceryOrder {
  id: string;
  createdAt: string; // ISO timestamp
  customerName: string;
  customerPhone: string; // 10 digits
  fulfillmentMode: FulfillmentMode;
  deliveryAddress?: string;
  items: OrderLineItem[];
  grandTotal: number;
  status: OrderStatus;
  confirmedAt?: string;
  completedAt?: string;
  source?: 'local' | 'whatsapp-link' | 'demo';
}
