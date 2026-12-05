/**
 * Generates crisp, lightweight inline SVG illustrations for grocery products
 * so every catalog card renders reliably offline and on GitHub Pages with zero broken images.
 */
type ArtStyle =
  | 'pouch'
  | 'bottle'
  | 'jar'
  | 'carton'
  | 'butter'
  | 'bread'
  | 'tin'
  | 'box'
  | 'wash';

interface ArtSpec {
  shape: ArtStyle;
  bg: string;
  accent: string;
  secondary: string;
  tag: string;
  emoji: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createProductArt(spec: ArtSpec): string {
  const { shape, bg, accent, secondary, tag, emoji } = spec;
  const safeTag = escapeXml(tag);

  let graphic = '';
  switch (shape) {
    case 'pouch':
      graphic = `
        <rect x="44" y="24" width="72" height="92" rx="12" fill="${accent}" />
        <path d="M44 36 H116" stroke="${secondary}" stroke-width="5" stroke-dasharray="6 4"/>
        <rect x="54" y="48" width="52" height="40" rx="8" fill="#FFFFFF" fill-opacity="0.92"/>
        <text x="80" y="72" text-anchor="middle" font-size="22">${emoji}</text>
        <rect x="54" y="94" width="52" height="14" rx="4" fill="${secondary}"/>
        <text x="80" y="104" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="8.5" fill="#FFFFFF">${safeTag}</text>
      `;
      break;
    case 'bottle':
      graphic = `
        <rect x="68" y="16" width="24" height="12" rx="4" fill="${secondary}"/>
        <path d="M62 28 H98 L108 52 V108 A10 10 0 0 1 98 118 H62 A10 10 0 0 1 52 108 V52 Z" fill="${accent}"/>
        <rect x="57" y="58" width="46" height="40" rx="6" fill="#FFFFFF" fill-opacity="0.93"/>
        <text x="80" y="81" text-anchor="middle" font-size="20">${emoji}</text>
        <text x="80" y="93" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="8" fill="${secondary}">${safeTag}</text>
      `;
      break;
    case 'jar':
      graphic = `
        <rect x="56" y="20" width="48" height="14" rx="5" fill="${secondary}"/>
        <rect x="48" y="34" width="64" height="82" rx="14" fill="${accent}"/>
        <rect x="55" y="52" width="50" height="46" rx="8" fill="#FFFFFF" fill-opacity="0.94"/>
        <text x="80" y="77" text-anchor="middle" font-size="22">${emoji}</text>
        <text x="80" y="92" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="8" fill="${secondary}">${safeTag}</text>
      `;
      break;
    case 'carton':
      graphic = `
        <polygon points="56,34 80,18 104,34" fill="${secondary}"/>
        <rect x="52" y="34" width="56" height="82" rx="8" fill="${accent}"/>
        <rect x="58" y="48" width="44" height="48" rx="6" fill="#FFFFFF" fill-opacity="0.95"/>
        <text x="80" y="75" text-anchor="middle" font-size="22">${emoji}</text>
        <text x="80" y="90" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="8" fill="${secondary}">${safeTag}</text>
      `;
      break;
    case 'butter':
      graphic = `
        <rect x="28" y="44" width="104" height="56" rx="10" fill="${accent}" stroke="${secondary}" stroke-width="3"/>
        <rect x="38" y="53" width="84" height="38" rx="6" fill="#FFFFFF" fill-opacity="0.94"/>
        <text x="58" y="78" text-anchor="middle" font-size="20">${emoji}</text>
        <text x="93" y="71" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="10" fill="${secondary}">${safeTag}</text>
        <text x="93" y="83" text-anchor="middle" font-family="Arial, sans-serif" font-weight="600" font-size="7.5" fill="#444749">PASTEURISED</text>
      `;
      break;
    case 'bread':
      graphic = `
        <path d="M40 58 C40 34 120 34 120 58 V106 A10 10 0 0 1 110 116 H50 A10 10 0 0 1 40 106 Z" fill="${accent}" stroke="${secondary}" stroke-width="3"/>
        <rect x="48" y="64" width="64" height="36" rx="8" fill="#FFFFFF" fill-opacity="0.93"/>
        <text x="80" y="84" text-anchor="middle" font-size="20">${emoji}</text>
        <text x="80" y="95" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="8" fill="${secondary}">${safeTag}</text>
      `;
      break;
    case 'tin':
      graphic = `
        <rect x="48" y="24" width="64" height="10" rx="4" fill="${secondary}"/>
        <rect x="46" y="34" width="68" height="80" rx="10" fill="${accent}"/>
        <circle cx="80" cy="68" r="22" fill="#FFFFFF" fill-opacity="0.95"/>
        <text x="80" y="76" text-anchor="middle" font-size="22">${emoji}</text>
        <text x="80" y="104" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="8.5" fill="#FFFFFF">${safeTag}</text>
      `;
      break;
    case 'box':
      graphic = `
        <rect x="38" y="30" width="84" height="84" rx="12" fill="${accent}"/>
        <rect x="46" y="40" width="68" height="46" rx="8" fill="#FFFFFF" fill-opacity="0.94"/>
        <text x="80" y="69" text-anchor="middle" font-size="24">${emoji}</text>
        <rect x="46" y="92" width="68" height="14" rx="4" fill="${secondary}"/>
        <text x="80" y="102" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="8.5" fill="#FFFFFF">${safeTag}</text>
      `;
      break;
    case 'wash':
      graphic = `
        <path d="M70 18 H90 L94 28 H66 Z" fill="${secondary}"/>
        <rect x="50" y="28" width="60" height="88" rx="16" fill="${accent}"/>
        <rect x="57" y="48" width="46" height="48" rx="8" fill="#FFFFFF" fill-opacity="0.94"/>
        <text x="80" y="75" text-anchor="middle" font-size="22">${emoji}</text>
        <text x="80" y="90" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="8" fill="${secondary}">${safeTag}</text>
      `;
      break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 132" width="160" height="132">
    <rect width="160" height="132" rx="14" fill="${bg}"/>
    <ellipse cx="80" cy="118" rx="42" ry="6" fill="#191C1E" fill-opacity="0.08"/>
    ${graphic}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
