import { storeConfig } from '../config/storeConfig';
import { FulfillmentMode, GroceryOrder, OrderLineItem } from '../types/grocery';

const ORDERS_STORAGE_KEY = 'jashwal_orders_v1';
const ORDERS_SEEDED_KEY = 'jashwal_orders_seeded_v1';
const ORDER_COUNTER_KEY = 'jashwal_order_counter_v1';

interface CompactOrderPayload {
  id: string;
  ts: string;
  n: string;
  p: string;
  m: 'D' | 'P';
  a?: string;
  i: Array<[string, string, number, number]>;
  t: number;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let idx = 0; idx < bytes.length; idx++) {
    binary += String.fromCharCode(bytes[idx]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + padding);
  const bytes = new Uint8Array(binary.length);
  for (let idx = 0; idx < binary.length; idx++) {
    bytes[idx] = binary.charCodeAt(idx);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeOrderPayload(order: GroceryOrder): string {
  const compact: CompactOrderPayload = {
    id: order.id,
    ts: order.createdAt,
    n: order.customerName,
    p: order.customerPhone,
    m: order.fulfillmentMode === 'Home Delivery' ? 'D' : 'P',
    ...(order.deliveryAddress ? { a: order.deliveryAddress } : {}),
    i: order.items.map((item) => [item.name, item.packSize, item.quantity, item.unitPrice]),
    t: order.grandTotal,
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeOrderPayload(encoded: string): GroceryOrder | null {
  try {
    const json = fromBase64Url(decodeURIComponent(encoded.trim()));
    const data = JSON.parse(json) as Partial<CompactOrderPayload>;

    if (!data || typeof data.id !== 'string' || !Array.isArray(data.i) || typeof data.n !== 'string') {
      return null;
    }

    const items: OrderLineItem[] = data.i
      .filter((row): row is [string, string, number, number] => Array.isArray(row) && row.length >= 4)
      .map((row, idx) => {
        const qty = Math.max(1, Number(row[2]) || 1);
        const unitPrice = Math.max(0, Number(row[3]) || 0);
        return {
          id: `item-${idx}`,
          name: String(row[0]),
          packSize: String(row[1]),
          quantity: qty,
          unitPrice,
          lineTotal: qty * unitPrice,
        };
      });

    if (items.length === 0) return null;

    const computedTotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const fulfillmentMode: FulfillmentMode = data.m === 'D' ? 'Home Delivery' : 'Counter Pickup';

    return {
      id: data.id,
      createdAt: typeof data.ts === 'string' ? data.ts : new Date().toISOString(),
      customerName: data.n,
      customerPhone: typeof data.p === 'string' ? data.p.replace(/\D/g, '').slice(-10) : '',
      fulfillmentMode,
      deliveryAddress: data.a ? String(data.a) : undefined,
      items,
      grandTotal: typeof data.t === 'number' && data.t > 0 ? data.t : computedTotal,
      status: 'Pending Verification',
      source: 'whatsapp-link',
    };
  } catch {
    return null;
  }
}

export function generateOrderId(): string {
  try {
    const raw = localStorage.getItem(ORDER_COUNTER_KEY);
    const nextNum = raw ? Math.max(1001, Number(raw) + 1) : 1001;
    localStorage.setItem(ORDER_COUNTER_KEY, String(nextNum));
    return `JE-${nextNum}`;
  } catch {
    return `JE-${1000 + Math.floor(Math.random() * 9000)}`;
  }
}

export function formatOrderTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return iso;
  }
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

export function buildAdminOrderUrl(order: GroceryOrder, useCurrentOrigin = false): string {
  const encoded = encodeOrderPayload(order);
  const baseUrl = useCurrentOrigin
    ? `${window.location.origin}${window.location.pathname}`
    : storeConfig.liveSiteUrl;
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return `${cleanBase}/#/admin?order=${encoded}`;
}

export function buildNewOrderWhatsappText(order: GroceryOrder): string {
  const adminUrl = buildAdminOrderUrl(order);
  const lines = [
    `*${storeConfig.storeName.toUpperCase()} — NEW ORDER*`,
    `Order ID: *#${order.id}*`,
    `Time: ${formatOrderTimestamp(order.createdAt)}`,
    ``,
    `*Customer:* ${order.customerName}`,
    `*Phone:* +91 ${order.customerPhone}`,
    `*Order Mode:* ${order.fulfillmentMode}`,
  ];

  if (order.fulfillmentMode === 'Home Delivery' && order.deliveryAddress) {
    lines.push(`*Delivery Address:* ${order.deliveryAddress}`);
  } else {
    lines.push(`*Pickup:* Store Counter (${storeConfig.storeName})`);
  }

  lines.push('', '*Itemized Bill:*');
  order.items.forEach((item, index) => {
    lines.push(
      `${index + 1}. ${item.name} (${item.packSize}) x ${item.quantity} = ₹${item.lineTotal.toLocaleString('en-IN')}`
    );
  });

  lines.push(
    ``,
    `*Grand Total: ₹${order.grandTotal.toLocaleString('en-IN')}*`,
    ``,
    `Tap to Verify & Accept in Staff Admin:`,
    adminUrl
  );

  return lines.join('\n');
}

export function buildNewOrderWhatsappUrl(order: GroceryOrder): string {
  const cleanNumber = storeConfig.storeWhatsappNumber.replace(/\D/g, '');
  const text = encodeURIComponent(buildNewOrderWhatsappText(order));
  return `https://wa.me/${cleanNumber}?text=${text}`;
}

export function buildCustomerConfirmWhatsappUrl(order: GroceryOrder): string {
  const cleanPhone = order.customerPhone.replace(/\D/g, '').slice(-10);
  const fullNumber = `91${cleanPhone}`;
  const fulfillmentMsg =
    order.fulfillmentMode === 'Home Delivery'
      ? `Your groceries are being packed for Home Delivery${order.deliveryAddress ? ` to ${order.deliveryAddress}` : ''}.`
      : `Your groceries are confirmed and ready for Counter Pickup at ${storeConfig.storeName}.`;

  const text = [
    `Hello ${order.customerName},`,
    ``,
    `Your order *#${order.id}* at *${storeConfig.storeName}* is *CONFIRMED*!`,
    fulfillmentMsg,
    ``,
    `Items: ${order.items.reduce((s, i) => s + i.quantity, 0)}`,
    `*Grand Total: ₹${order.grandTotal.toLocaleString('en-IN')}*`,
    ``,
    `Thank you for shopping with ${storeConfig.storeName}!`,
  ].join('\n');

  return `https://wa.me/${fullNumber}?text=${encodeURIComponent(text)}`;
}

export function buildCustomerVerifyWhatsappUrl(order: GroceryOrder): string {
  const cleanPhone = order.customerPhone.replace(/\D/g, '').slice(-10);
  const text = `Hi ${order.customerName}, we received your ${storeConfig.storeName} order #${order.id} for ₹${order.grandTotal.toLocaleString('en-IN')}. Confirming your ${order.fulfillmentMode.toLowerCase()} details now!`;
  return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(text)}`;
}

const SAMPLE_SEED_ORDERS: GroceryOrder[] = [
  {
    id: 'JE-0998',
    createdAt: new Date(Date.now() - 28 * 60_000).toISOString(),
    confirmedAt: new Date(Date.now() - 22 * 60_000).toISOString(),
    customerName: 'Vikram Joshi',
    customerPhone: '9820411290',
    fulfillmentMode: 'Home Delivery',
    deliveryAddress: 'Flat 304, Sai Krupa Residency, Station Road',
    items: [
      {
        id: 'basmati-rice-5kg',
        name: 'India Gate Classic Basmati Rice',
        packSize: '5 kg',
        quantity: 1,
        unitPrice: 540,
        lineTotal: 540,
      },
      {
        id: 'cow-ghee-500ml',
        name: 'Amul Pure Cow Ghee',
        packSize: '500 ml',
        quantity: 1,
        unitPrice: 335,
        lineTotal: 335,
      },
    ],
    grandTotal: 875,
    status: 'Order Confirmed',
    source: 'demo',
  },
  {
    id: 'JE-0994',
    createdAt: new Date(Date.now() - 135 * 60_000).toISOString(),
    confirmedAt: new Date(Date.now() - 128 * 60_000).toISOString(),
    completedAt: new Date(Date.now() - 105 * 60_000).toISOString(),
    customerName: 'Anjali Verma',
    customerPhone: '9765432109',
    fulfillmentMode: 'Counter Pickup',
    items: [
      {
        id: 'toor-dal-1kg',
        name: 'Unpolished Toor Dal',
        packSize: '1 kg',
        quantity: 1,
        unitPrice: 168,
        lineTotal: 168,
      },
      {
        id: 'california-almonds-250g',
        name: 'California Roasted Almonds',
        packSize: '250 g',
        quantity: 1,
        unitPrice: 285,
        lineTotal: 285,
      },
    ],
    grandTotal: 453,
    status: 'Completed',
    source: 'demo',
  },
];

export function loadOrders(): GroceryOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GroceryOrder[];
      if (Array.isArray(parsed)) return parsed;
    }
    const alreadySeeded = localStorage.getItem(ORDERS_SEEDED_KEY);
    if (!alreadySeeded) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(SAMPLE_SEED_ORDERS));
      localStorage.setItem(ORDERS_SEEDED_KEY, '1');
      return SAMPLE_SEED_ORDERS;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: GroceryOrder[]): void {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors
  }
}

export function mergeIncomingOrder(existing: GroceryOrder[], incoming: GroceryOrder): {
  orders: GroceryOrder[];
  importedNew: boolean;
} {
  const matchIdx = existing.findIndex(
    (o) =>
      o.id === incoming.id &&
      (o.createdAt === incoming.createdAt || o.customerPhone === incoming.customerPhone)
  );
  if (matchIdx >= 0) {
    return { orders: existing, importedNew: false };
  }

  // If another customer's device generated the same ID, keep the incoming order distinct
  const hasIdCollision = existing.some((o) => o.id === incoming.id);
  const safeOrder: GroceryOrder = hasIdCollision
    ? { ...incoming, id: `${incoming.id}-${incoming.customerPhone.slice(-2) || 'NEW'}` }
    : incoming;

  const updated = [safeOrder, ...existing];
  saveOrders(updated);
  return { orders: updated, importedNew: true };
}
