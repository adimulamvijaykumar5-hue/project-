/**
 * Types for the Festival Combo Pack Management System (Sharadha Stores)
 */

export interface Product {
  id: string;
  name: string;
  category: 'Sweets' | 'Snacks' | 'Puja Items' | 'Decorations' | 'Groceries' | 'Dry Fruits' | 'Wellness';
  price: number;
  stock: number;
  unit: string;
  shelfLifeDays: number;
  expiryDate: string; // YYYY-MM-DD
  thresholdStock: number; // For low stock alerts
  batchNumber: string;
  description: string;
  image: string; // URL or placeholder
}

export interface ComboItem {
  productId: string;
  quantity: number;
}

export interface ComboPack {
  id: string;
  name: string;
  products: ComboItem[];
  theme: 'Diwali' | 'Dussehra' | 'Ganesh Chaturthi' | 'Holi' | 'Generic / Celebration';
  price: number; // Original sum
  discountPrice: number; // Special combo price
  published: boolean;
  description: string;
  isCustom?: boolean; // If custom created by user
  giftNote?: string;
  promotionalText?: string;
}

export type OrderStatus = 'Pending' | 'Shipped' | 'Delivered' | 'Returned';
export type OrderType = 'Individual' | 'CorporateBulk';

export interface OrderItem {
  id: string;
  name: string;
  type: 'product' | 'combo';
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  orderType: OrderType;
  createdAt: string;
  shippingAddress: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  notes?: string;
}

export interface CorporateBulkRequest {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  status: 'Pending' | 'Quoted' | 'Approved' | 'Rejected';
  items: { name: string; quantity: number }[];
  budgetPerPack: number;
  expectedPackCount: number;
  eventDate: string;
  customRequirements: string;
  offeredQuoteAmount?: number;
  internalNotes?: string;
}

export interface SupportTicket {
  id: string;
  customerName: string;
  email: string;
  subject: string;
  message: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
  replies: { sender: 'Support' | 'Customer'; text: string; timestamp: string }[];
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface NotificationLog {
  id: string;
  type: 'Email' | 'WhatsApp';
  recipient: string;
  title: string;
  body: string;
  sentAt: string;
}
