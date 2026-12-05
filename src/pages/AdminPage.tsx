import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  ShieldCheck,
  Store,
  Trash2,
  Truck,
  XCircle,
} from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import { GroceryOrder } from '../types/grocery';
import {
  buildCustomerConfirmWhatsappUrl,
  buildCustomerVerifyWhatsappUrl,
  decodeOrderPayload,
  formatOrderTimestamp,
  formatRelativeTime,
  loadOrders,
  mergeIncomingOrder,
  saveOrders,
} from '../utils/orderCodec';

const ADMIN_SESSION_KEY = 'jashwal_admin_unlocked_v1';

type QueueTab = 'pending' | 'confirmed' | 'completed';

export function AdminPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [orders, setOrders] = useState<GroceryOrder[]>(loadOrders);
  const [activeTab, setActiveTab] = useState<QueueTab>('pending');
  const [importedOrderId, setImportedOrderId] = useState<string | null>(null);
  const [justConfirmedOrder, setJustConfirmedOrder] = useState<GroceryOrder | null>(null);

  // Automatically import & merge any order passed via ?order=... in HashRouter or window search
  useEffect(() => {
    const hashOrderParam = searchParams.get('order');
    const windowOrderParam = new URLSearchParams(window.location.search).get('order');
    const rawParam = hashOrderParam || windowOrderParam;
    if (!rawParam) return;

    const decoded = decodeOrderPayload(rawParam);
    if (!decoded) return;

    setOrders((prev) => {
      const { orders: merged } = mergeIncomingOrder(prev, decoded);
      return merged;
    });
    setImportedOrderId(decoded.id);
    setActiveTab('pending');

    if (hashOrderParam) {
      const next = new URLSearchParams(searchParams);
      next.delete('order');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === storeConfig.adminPin) {
      setUnlocked(true);
      setPinError('');
      setPinInput('');
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      } catch {
        // Ignore sessionStorage error
      }
    } else {
      setPinError('Incorrect PIN. Check src/config/storeConfig.ts for your configured Staff PIN.');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const updateOrderStatus = (
    orderId: string,
    nextStatus: GroceryOrder['status']
  ): GroceryOrder | undefined => {
    let updatedTarget: GroceryOrder | undefined;
    setOrders((prev) => {
      const next = prev.map((o) => {
        if (o.id !== orderId) return o;
        updatedTarget = {
          ...o,
          status: nextStatus,
          ...(nextStatus === 'Order Confirmed' ? { confirmedAt: new Date().toISOString() } : {}),
          ...(nextStatus === 'Completed' ? { completedAt: new Date().toISOString() } : {}),
        };
        return updatedTarget;
      });
      saveOrders(next);
      return next;
    });
    return updatedTarget;
  };

  const handleAcceptAndConfirm = (order: GroceryOrder) => {
    const confirmed: GroceryOrder = {
      ...order,
      status: 'Order Confirmed',
      confirmedAt: new Date().toISOString(),
    };
    setOrders((prev) => {
      const next = prev.map((o) => (o.id === order.id ? confirmed : o));
      saveOrders(next);
      return next;
    });
    setJustConfirmedOrder(confirmed);
    setActiveTab('confirmed');
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => {
      const next = prev.filter((o) => o.id !== orderId);
      saveOrders(next);
      return next;
    });
  };

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === 'Pending Verification'),
    [orders]
  );
  const confirmedOrders = useMemo(
    () => orders.filter((o) => o.status === 'Order Confirmed'),
    [orders]
  );
  const completedOrders = useMemo(
    () => orders.filter((o) => o.status === 'Completed' || o.status === 'Cancelled'),
    [orders]
  );

  const displayedOrders =
    activeTab === 'pending'
      ? pendingOrders
      : activeTab === 'confirmed'
      ? confirmedOrders
      : completedOrders;

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Staff Admin Header */}
      <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant shadow-sm">
        <div className="max-w-3xl mx-auto px-lg py-md flex items-center justify-between gap-sm">
          <div className="flex items-center gap-sm min-w-0">
            <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="font-headline text-base sm:text-lg font-semibold text-on-surface truncate">
                {storeConfig.storeName} Admin
              </h1>
              <p className="font-body text-xs text-on-surface-variant truncate">
                Order Verification Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-xs sm:gap-sm shrink-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:border-primary font-label text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Store</span>
            </Link>

            {unlocked && (
              <button
                type="button"
                onClick={handleLock}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-surface-container-low text-on-surface border border-outline-variant hover:border-primary font-label text-xs font-semibold transition-colors"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lock PIN</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* PIN Lock Gate */}
      {!unlocked ? (
        <main className="flex-1 flex items-center justify-center p-lg">
          <form
            onSubmit={handleUnlock}
            className="w-full max-w-sm bg-surface-container-lowest rounded-xl border border-outline-variant p-xl flex flex-col items-center gap-md shadow-md animate-card-enter"
          >
            <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
              <KeyRound className="w-6 h-6" aria-hidden="true" />
            </div>

            <div className="text-center flex flex-col gap-1">
              <h2 className="font-headline text-xl font-semibold text-on-surface">
                Staff PIN Required
              </h2>
              <p className="font-body text-xs text-on-surface-variant">
                Enter store PIN to view &amp; confirm customer orders
              </p>
            </div>

            {importedOrderId && (
              <div className="w-full rounded-md bg-primary-container/70 text-on-primary-container px-3 py-2 text-xs text-center font-medium">
                New WhatsApp order <span className="font-mono font-semibold">#{importedOrderId}</span>{' '}
                is ready inside! Unlock to verify.
              </div>
            )}

            <input
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={12}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              aria-label="Staff Admin PIN"
              className="w-44 text-center font-mono text-2xl tracking-[0.35em] rounded-md border border-outline-variant bg-surface px-md py-2.5 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />

            {pinError && (
              <p role="alert" className="text-xs text-error font-medium text-center">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-primary hover:bg-secondary text-on-primary px-lg py-3 rounded-md font-headline text-sm font-semibold shadow-sm active:scale-95 transition-all"
            >
              Unlock Dashboard
            </button>
          </form>
        </main>
      ) : (
        /* Unlocked Staff Dashboard */
        <main className="flex-1 w-full max-w-3xl mx-auto p-lg flex flex-col gap-md pb-16">
          {/* Active Session Banner */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant px-md py-2.5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-primary" aria-hidden="true" />
              <span className="font-label font-semibold text-on-surface">Staff Session Active</span>
            </div>
            <span className="font-mono text-on-surface-variant">PIN ••••</span>
          </div>

          {/* Incoming WhatsApp Order Alert */}
          {importedOrderId && (
            <div
              role="status"
              className="rounded-lg bg-primary-container border border-primary/25 text-on-primary-container px-md py-3 flex items-center justify-between gap-sm animate-card-enter"
            >
              <div className="flex items-center gap-2 text-xs">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>
                  Order <strong className="font-mono">#{importedOrderId}</strong> imported from
                  WhatsApp link and ready for verification.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setImportedOrderId(null)}
                className="text-xs font-semibold underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* One-Tap Customer Confirmation Banner after Accepting */}
          {justConfirmedOrder && (
            <div
              role="status"
              className="rounded-lg bg-surface-container-lowest border-2 border-primary p-md flex flex-col sm:flex-row sm:items-center justify-between gap-sm shadow-sm animate-card-enter"
            >
              <div className="flex flex-col gap-0.5">
                <span className="font-headline text-sm font-semibold text-primary flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Order #{justConfirmedOrder.id} Confirmed!
                </span>
                <span className="font-body text-xs text-on-surface-variant">
                  Send confirmation update directly to {justConfirmedOrder.customerName} (+91{' '}
                  {justConfirmedOrder.customerPhone}).
                </span>
              </div>
              <a
                href={buildCustomerConfirmWhatsappUrl(justConfirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-secondary text-on-primary px-4 py-2 rounded-md font-headline text-xs font-semibold shadow-sm shrink-0 transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send Confirmation on WhatsApp</span>
              </a>
            </div>
          )}

          {/* 3 Status Queue Tabs */}
          <div
            role="tablist"
            aria-label="Order verification queues"
            className="grid grid-cols-3 gap-xs bg-surface-container-low p-1 rounded-md"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'pending'}
              onClick={() => setActiveTab('pending')}
              className={`py-2 px-2 rounded-sm font-headline text-xs font-semibold transition-all text-center flex items-center justify-center gap-1.5 ${
                activeTab === 'pending'
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="truncate">Pending Verification</span>
              <span className="px-1.5 py-0.5 rounded-full bg-warning-container text-on-warning-container text-[10px] tabular-nums">
                {pendingOrders.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'confirmed'}
              onClick={() => setActiveTab('confirmed')}
              className={`py-2 px-2 rounded-sm font-headline text-xs font-semibold transition-all text-center flex items-center justify-center gap-1.5 ${
                activeTab === 'confirmed'
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="truncate">Confirmed Orders</span>
              <span className="px-1.5 py-0.5 rounded-full bg-primary-container text-on-primary-container text-[10px] tabular-nums">
                {confirmedOrders.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'completed'}
              onClick={() => setActiveTab('completed')}
              className={`py-2 px-2 rounded-sm font-headline text-xs font-semibold transition-all text-center flex items-center justify-center gap-1.5 ${
                activeTab === 'completed'
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="truncate">Completed</span>
              <span className="px-1.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[10px] tabular-nums">
                {completedOrders.length}
              </span>
            </button>
          </div>

          {/* Order Cards List */}
          <div role="tabpanel" className="flex flex-col gap-md">
            {displayedOrders.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-xl text-center flex flex-col items-center gap-sm">
                <Clock className="w-8 h-8 text-on-surface-variant/60" aria-hidden="true" />
                <h2 className="font-headline text-base font-semibold text-on-surface">
                  No orders in this queue
                </h2>
                <p className="font-body text-xs text-on-surface-variant max-w-sm">
                  {activeTab === 'pending'
                    ? 'When customers place an order or you tap an Admin link from WhatsApp, it will appear here immediately.'
                    : activeTab === 'confirmed'
                    ? 'Accepted orders appear here with one-tap WhatsApp confirmation.'
                    : 'Completed or cancelled orders will be listed here.'}
                </p>
              </div>
            ) : (
              displayedOrders.map((order) => (
                <article
                  key={order.id}
                  className="animate-card-enter bg-surface-container-lowest rounded-lg border border-outline-variant p-lg flex flex-col gap-md shadow-sm"
                >
                  <header className="flex items-start justify-between gap-sm">
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-sm font-semibold text-on-surface">
                          #{order.id}
                        </span>
                        <span
                          className="font-body text-xs text-on-surface-variant"
                          title={formatOrderTimestamp(order.createdAt)}
                        >
                          {formatRelativeTime(order.createdAt)}
                        </span>
                      </div>
                      <h2 className="font-headline text-base font-semibold text-on-surface">
                        {order.customerName}
                      </h2>
                      <div className="flex items-center gap-1.5 text-xs text-on-surface-variant flex-wrap">
                        {order.fulfillmentMode === 'Home Delivery' ? (
                          <Truck className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                        ) : (
                          <Store className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                        )}
                        <span className="font-medium">{order.fulfillmentMode}</span>
                        <span>•</span>
                        <span className="font-mono">+91 {order.customerPhone}</span>
                      </div>
                      {order.deliveryAddress && (
                        <div className="flex items-start gap-1.5 text-xs text-on-surface-variant mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-outline shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{order.deliveryAddress}</span>
                        </div>
                      )}
                    </div>

                    <span
                      role="status"
                      className={`px-2.5 py-1 rounded-full font-label text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                        order.status === 'Pending Verification'
                          ? 'bg-warning-container text-on-warning-container'
                          : order.status === 'Order Confirmed'
                          ? 'bg-primary-container text-on-primary-container'
                          : order.status === 'Cancelled'
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-surface-container-low text-on-surface-variant'
                      }`}
                    >
                      {order.status}
                    </span>
                  </header>

                  {/* Tap-to-Call & Tap-to-WhatsApp Verification Buttons */}
                  {order.customerPhone && (
                    <div className="grid grid-cols-2 gap-sm">
                      <a
                        href={`tel:+91${order.customerPhone}`}
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-surface-container-low text-on-surface border border-outline-variant hover:border-primary font-label text-xs font-semibold transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                        <span>Call Customer</span>
                      </a>

                      <a
                        href={buildCustomerVerifyWhatsappUrl(order)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-primary-container text-on-primary-container hover:bg-secondary-container font-label text-xs font-semibold transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>WhatsApp Verify</span>
                      </a>
                    </div>
                  )}

                  {/* Full Itemized Grocery Bill */}
                  <div className="bg-surface rounded-md p-md flex flex-col gap-1.5 border border-outline-variant">
                    {order.items.map((item) => (
                      <div
                        key={`${order.id}-${item.id}`}
                        className="flex items-start justify-between gap-sm text-xs"
                      >
                        <span className="text-on-surface">
                          {item.quantity}× {item.name} ({item.packSize})
                          <span className="text-on-surface-variant ml-1">@ ₹{item.unitPrice}</span>
                        </span>
                        <span className="text-on-surface font-medium tabular-nums shrink-0">
                          ₹{item.lineTotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                    <div className="border-t border-outline-variant mt-1 pt-2 flex items-center justify-between">
                      <span className="font-headline text-sm font-semibold text-on-surface">
                        Grand Total
                      </span>
                      <span className="font-headline text-base font-bold text-on-surface tabular-nums">
                        ₹{order.grandTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Status Actions Footer */}
                  <footer className="flex flex-wrap items-center gap-sm">
                    {order.status === 'Pending Verification' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleAcceptAndConfirm(order)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-secondary text-on-primary px-4 py-2.5 rounded-md font-headline text-xs font-semibold shadow-sm active:scale-95 transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Accept &amp; Confirm Order</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, 'Cancelled')}
                          className="inline-flex items-center justify-center gap-1 bg-surface-container-low text-on-surface-variant hover:bg-error-container hover:text-on-error-container px-4 py-2.5 rounded-md font-headline text-xs font-semibold transition-colors"
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          <span>Cancel</span>
                        </button>
                      </>
                    )}

                    {order.status === 'Order Confirmed' && (
                      <>
                        <a
                          href={buildCustomerConfirmWhatsappUrl(order)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-secondary text-on-primary px-4 py-2.5 rounded-md font-headline text-xs font-semibold shadow-sm transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
                          <span>Send Confirmation on WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, 'Completed')}
                          className="inline-flex items-center justify-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface border border-outline-variant px-4 py-2.5 rounded-md font-headline text-xs font-semibold transition-colors"
                        >
                          <PackageCheck className="w-4 h-4 text-primary" aria-hidden="true" />
                          <span>Mark Completed</span>
                        </button>
                      </>
                    )}

                    {(order.status === 'Completed' || order.status === 'Cancelled') && (
                      <div className="w-full flex items-center justify-between text-xs text-on-surface-variant">
                        <span>
                          {order.status === 'Completed' ? 'Order fulfilled' : 'Order cancelled'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(order.id)}
                          className="inline-flex items-center gap-1 text-error hover:underline font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    )}
                  </footer>
                </article>
              ))
            )}
          </div>
        </main>
      )}
    </div>
  );
}
