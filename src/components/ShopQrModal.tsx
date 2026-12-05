import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, X } from 'lucide-react';
import { storeConfig } from '../config/storeConfig';
import { closeTopLayerDialog, isPointerOutsideDialog } from '../utils/dialogAnimation';

interface ShopQrModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShopQrModal({ open, onClose }: ShopQrModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(storeConfig.liveSiteUrl, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#191C1E',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        // Ignore QR generation error
      });
    return () => {
      cancelled = true;
    };
  }, []);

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

  const handleRequestClose = () => {
    void closeTopLayerDialog(dialogRef.current, onClose);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(storeConfig.liveSiteUrl);
    } catch {
      const input = document.createElement('input');
      input.value = storeConfig.liveSiteUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPng = async () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 900;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background card
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Green header banner
      ctx.fillStyle = '#0C831F';
      ctx.fillRect(0, 0, canvas.width, 148);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 40px Poppins, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(storeConfig.storeName, canvas.width / 2, 74);

      ctx.font = '600 22px Commissioner, Arial, sans-serif';
      ctx.fillStyle = '#C9FFBE';
      ctx.fillText('15 Mins Pickup & Local Delivery • Order via WhatsApp', canvas.width / 2, 118);

      // QR frame
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, storeConfig.liveSiteUrl, {
        width: 480,
        margin: 2,
        errorCorrectionLevel: 'H',
        color: { dark: '#191C1E', light: '#FFFFFF' },
      });

      ctx.strokeStyle = '#D9DADC';
      ctx.lineWidth = 4;
      ctx.strokeRect(100, 190, 520, 520);
      ctx.drawImage(qrCanvas, 120, 210, 480, 480);

      // Footer instructions
      ctx.fillStyle = '#191C1E';
      ctx.font = 'bold 28px Poppins, Arial, sans-serif';
      ctx.fillText('Scan QR to Browse & Order Groceries', canvas.width / 2, 775);

      ctx.fillStyle = '#444749';
      ctx.font = '500 18px monospace';
      ctx.fillText(storeConfig.liveSiteUrl, canvas.width / 2, 822);

      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${storeConfig.storeName.toLowerCase().replace(/\s+/g, '-')}-shop-qr.png`;
      link.href = pngUrl;
      link.click();
    } catch {
      // Fallback to raw QR download
      if (!qrDataUrl) return;
      const link = document.createElement('a');
      link.download = 'jashwal-enterprise-qr.png';
      link.href = qrDataUrl;
      link.click();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="shop-qr-title"
      closedby="any"
      className="top-layer-modal m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl bg-surface-container-lowest p-0 text-on-surface shadow-2xl border border-outline-variant"
    >
      <div className="p-xl flex flex-col items-center gap-md">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-xs">
            <QrCode className="w-5 h-5 text-primary" aria-hidden="true" />
            <h2 id="shop-qr-title" className="font-headline text-lg font-semibold text-on-surface">
              {storeConfig.storeName} QR
            </h2>
          </div>
          <button
            type="button"
            onClick={handleRequestClose}
            aria-label="Close Shop QR dialog"
            className="w-9 h-9 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="w-full rounded-lg bg-surface border border-outline-variant p-md flex flex-col items-center gap-sm">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for ${storeConfig.storeName} store link`}
              className="w-52 h-52 rounded-md bg-white p-2 shadow-sm"
            />
          ) : (
            <div className="w-52 h-52 rounded-md bg-surface-container-low animate-pulse" />
          )}
          <span className="font-mono text-[11px] text-on-surface-variant break-all text-center px-xs">
            {storeConfig.liveSiteUrl}
          </span>
        </div>

        <p className="font-body text-xs text-on-surface-variant text-center leading-relaxed">
          Print and display this QR at your shop counter or share on WhatsApp so customers can open
          your storefront instantly.
        </p>

        <div className="grid grid-cols-2 gap-sm w-full pt-xs">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center justify-center gap-1.5 bg-primary hover:bg-secondary text-on-primary px-md py-2.5 rounded-md font-headline text-xs font-semibold shadow-sm active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download QR (PNG)</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface border border-outline-variant px-md py-2.5 rounded-md font-headline text-xs font-semibold active:scale-95 transition-all"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-primary" aria-hidden="true" />
                <span className="text-primary">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>
    </dialog>
  );
}
