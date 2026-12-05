import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import { useCart } from '../context/CartContext';
import { FulfillmentMode, GroceryOrder } from '../types/grocery';
import { closeTopLayerDialog, isPointerOutsideDialog } from '../utils/dialogAnimation';
import {
  buildNewOrderWhatsappUrl,
  encodeOrderPayload,
  formatOrderTimestamp,
  generateOrderId,
  loadOrders,
  saveOrders,
} from '../utils/orderCodec';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);

  const { items, totalItems, totalAmount, totalSavings, incrementItem, decrementItem, clearCart } =
    useCart();

  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>('Home Delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [formError, setFormError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<GroceryOrder | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.removeAttribute('data-closing');
      dialog.showModal();
    } else if (!open && dialog.open) {
      void closeTopLayerDialog(dialog);
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      void closeTopLayerDialog(dialog, onClose);
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutsideRef.current = isPointerOutsideDialog(e, dialog);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutsideRef.current && isPointerOutsideDialog(e, dialog)) {
        void closeTopLayerDialog(dialog, onClose);
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onClose]);

  const handleClose = () => {
    void closeTopLayerDialog(dialogRef.current, () => {
      onClose();
    });
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (items.length === 0) {
      setFormError('Your cart is empty. Please add at least one item.');
      return;
    }

    const trimmedName = customerName.trim();
    const digitsPhone = customerPhone.replace(/\D/g, '');
    const trimmedAddress = deliveryAddress.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(digitsPhone) && digitsPhone.length !== 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (fulfillmentMode === 'Home Delivery' && trimmedAddress.length < 5) {
      setFormError('Please enter your delivery address for Home Delivery.');
      return;
    }

    const order: GroceryOrder = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      customerName: trimmedName,
      customerPhone: digitsPhone,
      fulfillmentMode,
      deliveryAddress: fulfillmentMode === 'Home Delivery' ? trimmedAddress : undefined,
      items: items.map((entry) => ({
        id: entry.product.id,
        name: entry.product.name,
        packSize: entry.product.packSize,
        quantity: entry.quantity,
        unitPrice: entry.product.price,
        lineTotal: entry.product.price * entry.quantity,
      })),
      grandTotal: totalAmount,
      status: 'Pending Verification',
      source: 'local',
    };

    // Persist order locally
    const existingOrders = loadOrders();
    saveOrders([order, ...existingOrders]);

    // Open WhatsApp with formatted bill + Staff Admin verification link
    const whatsappUrl = buildNewOrderWhatsappUrl(order);
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    // Switch drawer to live Order Status Screen & clear active cart
    setPlacedOrder(order);
    clearCart();
  };

  const handleStartNewOrder = () => {
    setPlacedOrder(null);
    setFormError('');
    handleClose();
  };

  const encodedOrderParam = placedOrder ? encodeOrderPayload(placedOrder) : '';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-drawer-title"
      closedby="any"
      className="top-layer-drawer w-full max-w-lg mx-auto mt-auto mb-0 sm:my-auto rounded-t-xl sm:rounded-xl bg-surface p-0 text-on-surface shadow-2xl border border-outline-variant max-h-[92dvh] overflow-y-auto"
    >
      <div className="flex flex-col gap-md p-lg pb-xl">
        {/* Drawer Handle & Header */}
        <div className="flex flex-col gap-sm sticky top-0 bg-surface pt-xs pb-sm z-10 border-b border-outline-variant/60">
          <div className="w-10 h-1 rounded-full bg-outline-variant mx-auto sm:hidden" />
          <div className="flex items-center justify-between gap-sm">
            <div>
              <h2 id="cart-drawer-title" className="font-headline text-xl font-semibold text-on-surface">
                {placedOrder ? 'Order Status' : 'Your Cart & Bill'}
              </h2>
              <p className="font-body text-xs text-on-surface-variant">
                {placedOrder
                  ? `${storeConfig.storeName} • Sent for verification`
                  : 'Review itemized bill & send on WhatsApp'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close cart drawer"
              className="w-10 h-10 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ── VIEW 1: LIVE ORDER STATUS SCREEN ── */}
        {placedOrder ? (
          <div className="flex flex-col gap-md">
            <section
              aria-label="Order Status Summary"
              className="bg-surface-container-lowest rounded-lg border border-outline-variant p-md flex flex-wrap items-center justify-between gap-sm shadow-sm"
            >
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-[11px] font-semibold text-on-surface-variant uppercase tracking-wide">
                  Order ID
                </span>
                <span className="font-mono text-base font-semibold text-on-surface">
                  #{placedOrder.id}
                </span>
                <span className="font-body text-[11px] text-on-surface-variant">
                  {formatOrderTimestamp(placedOrder.createdAt)}
                </span>
              </div>

              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-warning-container text-on-warning-container font-label text-xs font-semibold whitespace-nowrap"
              >
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pending Store Verification</span>
              </span>
            </section>

            <div className="rounded-lg bg-primary-container/70 border border-primary/20 text-on-primary-container p-md flex items-start gap-sm">
              <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs leading-relaxed">
                <p className="font-headline font-semibold">
                  Order #{placedOrder.id} ready on WhatsApp!
                </p>
                <p className="mt-0.5">
                  Please send the pre-filled WhatsApp message to {storeConfig.storeName}. Our staff
                  will call or message you on{' '}
                  <span className="font-mono font-semibold">+91 {placedOrder.customerPhone}</span> to
                  confirm.
                </p>
              </div>
            </div>

            {/* Itemized Recap */}
            <section className="bg-surface-container-lowest rounded-lg border border-outline-variant p-lg flex flex-col gap-sm shadow-sm">
              <div className="flex items-center justify-between border-b border-outline-variant pb-xs">
                <h3 className="font-headline text-sm font-semibold text-on-surface">
                  Itemized Bill Summary
                </h3>
                <span className="font-label text-xs text-on-surface-variant">
                  {placedOrder.fulfillmentMode}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {placedOrder.items.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-sm text-xs">
                    <div className="flex flex-col">
                      <span className="font-title font-semibold text-on-surface">{item.name}</span>
                      <span className="text-on-surface-variant tabular-nums">
                        {item.packSize} • Qty {item.quantity} × ₹{item.unitPrice}
                      </span>
                    </div>
                    <span className="font-headline font-semibold text-on-surface tabular-nums">
                      ₹{item.lineTotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-outline-variant pt-sm flex items-center justify-between">
                <span className="font-headline text-sm font-semibold text-on-surface">
                  Grand Total
                </span>
                <span className="font-headline text-lg font-bold text-primary tabular-nums">
                  ₹{placedOrder.grandTotal.toLocaleString('en-IN')}
                </span>
              </div>

              {placedOrder.deliveryAddress && (
                <div className="mt-xs pt-xs border-t border-outline-variant/60 text-xs text-on-surface-variant flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{placedOrder.deliveryAddress}</span>
                </div>
              )}
            </section>

            <div className="flex flex-col gap-sm">
              <a
                href={buildNewOrderWhatsappUrl(placedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-secondary text-on-primary px-lg py-3 rounded-md font-headline text-sm font-semibold shadow-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Open WhatsApp Again</span>
              </a>

              <Link
                to={`/admin?order=${encodedOrderParam}`}
                onClick={handleClose}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-surface-container-lowest hover:bg-surface-container-low text-on-surface border border-outline-variant px-lg py-2.5 rounded-md font-headline text-xs font-semibold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                <span>Open Order in Local Staff Admin</span>
              </Link>

              <button
                type="button"
                onClick={handleStartNewOrder}
                className="w-full py-2.5 rounded-md font-headline text-xs font-semibold text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          /* ── VIEW 2: EMPTY CART ── */
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-xl flex flex-col items-center text-center gap-md">
            <div className="w-14 h-14 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center">
              <ShoppingBag className="w-7 h-7" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-headline text-base font-semibold text-on-surface">
                Your grocery cart is empty
              </h3>
              <p className="font-body text-xs text-on-surface-variant mt-1">
                Tap ADD on any item in the storefront to start building your bill.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="bg-primary hover:bg-secondary text-on-primary px-lg py-2.5 rounded-md font-headline text-sm font-semibold transition-colors"
            >
              Browse Groceries
            </button>
          </div>
        ) : (
          /* ── VIEW 3: ITEMIZED BILL + CUSTOMER CHECKOUT FORM ── */
          <form onSubmit={handlePlaceOrder} className="flex flex-col gap-md" noValidate>
            {/* Itemized Bill Card */}
            <section
              aria-label="Itemized Grocery Bill"
              className="bg-surface-container-lowest rounded-lg border border-outline-variant p-lg flex flex-col gap-md shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-outline-variant pb-sm">
                <h3 className="font-headline text-base font-semibold text-on-surface">
                  Itemized Bill
                </h3>
                <span className="font-label text-xs font-semibold text-on-surface-variant tabular-nums">
                  {totalItems} {totalItems === 1 ? 'Item' : 'Items'}
                </span>
              </div>

              <div className="flex flex-col gap-md">
                {items.map(({ product, quantity }) => {
                  const lineTotal = product.price * quantity;
                  return (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-sm pb-xs border-b border-outline-variant/40 last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-col min-w-0 flex-1">
                        <span className="font-title text-sm font-semibold text-on-surface truncate">
                          {product.name}
                        </span>
                        <span className="font-body text-xs text-on-surface-variant tabular-nums">
                          {product.packSize} • ₹{product.price} × {quantity}
                        </span>
                      </div>

                      <div className="flex items-center gap-sm shrink-0">
                        <div className="inline-flex items-center bg-surface-container-low border border-outline-variant rounded-sm overflow-hidden">
                          <button
                            type="button"
                            onClick={() => decrementItem(product.id)}
                            aria-label={`Decrease ${product.name}`}
                            className="p-1.5 text-on-surface hover:bg-surface-container transition-colors"
                          >
                            <Minus className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <span className="px-2 font-headline text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => incrementItem(product.id, e.currentTarget)}
                            aria-label={`Increase ${product.name}`}
                            className="p-1.5 text-primary hover:bg-primary-container transition-colors"
                          >
                            <Plus className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="font-headline text-sm font-semibold text-on-surface tabular-nums min-w-[3.5rem] text-right">
                          ₹{lineTotal.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-outline-variant pt-sm flex flex-col gap-1.5">
                {totalSavings > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-on-surface-variant">MRP Savings</span>
                    <span className="font-label font-semibold text-primary tabular-nums">
                      -₹{totalSavings.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between text-xs">
                  <span className="text-on-surface-variant">Local Delivery / Service Fee</span>
                  <span className="font-label font-semibold text-primary">FREE</span>
                </div>
                <div className="flex items-center justify-between pt-xs border-t border-outline-variant/60">
                  <span className="font-headline text-base font-semibold text-on-surface">
                    Grand Total
                  </span>
                  <span className="font-headline text-xl font-bold text-on-surface tabular-nums">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </section>

            {/* Customer Details & Fulfillment Mode */}
            <section
              aria-label="Customer Details"
              className="bg-surface-container-lowest rounded-lg border border-outline-variant p-lg flex flex-col gap-md shadow-sm"
            >
              <h3 className="font-headline text-base font-semibold text-on-surface">
                Customer Details
              </h3>

              {/* Order Mode Segmented Tabs */}
              <div
                role="tablist"
                aria-label="Order Mode"
                className="grid grid-cols-2 gap-xs bg-surface-container-low p-1 rounded-md"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={fulfillmentMode === 'Home Delivery'}
                  onClick={() => setFulfillmentMode('Home Delivery')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-sm font-headline text-xs font-semibold transition-all duration-state-change ${
                    fulfillmentMode === 'Home Delivery'
                      ? 'bg-surface-container-lowest text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Truck className="w-4 h-4" aria-hidden="true" />
                  <span>Home Delivery</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={fulfillmentMode === 'Counter Pickup'}
                  onClick={() => setFulfillmentMode('Counter Pickup')}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-sm font-headline text-xs font-semibold transition-all duration-state-change ${
                    fulfillmentMode === 'Counter Pickup'
                      ? 'bg-surface-container-lowest text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Store className="w-4 h-4" aria-hidden="true" />
                  <span>Counter Pickup</span>
                </button>
              </div>

              <label className="flex flex-col gap-1 w-full">
                <span className="font-label text-xs font-semibold text-on-surface">
                  Customer Name <span className="text-error">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </label>

              <label className="flex flex-col gap-1 w-full">
                <span className="font-label text-xs font-semibold text-on-surface">
                  10-Digit Mobile Number <span className="text-error">*</span>
                </span>
                <div className="flex items-center w-full rounded-md border border-outline-variant bg-surface-container-lowest focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                  <span className="pl-3 pr-1.5 font-mono text-sm text-on-surface-variant select-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit WhatsApp number"
                    className="w-full border-0 bg-transparent pl-1 pr-3 py-2.5 text-sm text-on-surface tabular-nums placeholder:text-on-surface-variant focus:outline-none focus:ring-0"
                  />
                </div>
              </label>

              {fulfillmentMode === 'Home Delivery' && (
                <label className="flex flex-col gap-1 w-full">
                  <span className="font-label text-xs font-semibold text-on-surface">
                    Delivery Address <span className="text-error">*</span>
                  </span>
                  <textarea
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House / Flat no., Building, Street, Landmark"
                    className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                  />
                </label>
              )}

              {fulfillmentMode === 'Counter Pickup' && (
                <div className="rounded-md bg-surface-container-low px-3 py-2 text-xs text-on-surface-variant flex items-center gap-2">
                  <Store className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span>
                    Collect your packed order directly from the {storeConfig.storeName} counter.
                  </span>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="rounded-md bg-error-container text-on-error-container px-3 py-2 text-xs font-medium"
                >
                  {formError}
                </div>
              )}
            </section>

            {/* Primary WhatsApp Checkout CTA */}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 bg-primary hover:bg-secondary text-on-primary px-lg py-3.5 rounded-md font-headline text-sm font-semibold shadow-md active:scale-[0.98] transition-all duration-state-change"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span>Place Order &amp; Send Bill on WhatsApp</span>
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
