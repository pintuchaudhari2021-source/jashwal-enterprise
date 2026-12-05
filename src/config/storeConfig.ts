/**
 * ============================================================================
 * JASHWAL ENTERPRISE — CENTRAL STORE CONFIGURATION
 * ============================================================================
 * Edit the values below before deploying to GitHub Pages.
 * All storefront branding, WhatsApp checkout links, Shop QR codes, and
 * Staff Admin PIN protection read directly from this single file.
 */
export const storeConfig = {
  /** Display name shown in the storefront header, bill, WhatsApp message & QR poster */
  storeName: 'Jashwal Enterprise',

  /**
   * Store owner's WhatsApp number WITH country code and NO '+' or spaces.
   * Example for India (+91 98765 43210): "919876543210"
   * Paste your real WhatsApp Business / personal number here before going live.
   */
  storeWhatsappNumber: '91XXXXXXXXXX',

  /**
   * Full live GitHub Pages URL of your store (with trailing slash or without).
   * Example: "https://rahuljashwal.github.io/jashwal-enterprise/"
   * Used for:
   *  1) Generating the printable "Shop QR" code for your counter/flyers
   *  2) Building the direct Staff Admin verification link inside WhatsApp orders
   */
  liveSiteUrl: 'https://pintuchaudhari2021-source.github.io/jashwal-enterprise/',

  /**
   * 4-digit (or custom) Staff PIN to unlock the /#/admin Order Verification Dashboard.
   * Currently set to "9801". Update this anytime before redeploying.
   */
  adminPin: '9801',
} as const;
