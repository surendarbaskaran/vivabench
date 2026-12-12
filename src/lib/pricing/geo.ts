export type PricingRegion = 'IN' | 'EU' | 'GLOBAL';

export interface RegionalPricing {
  region: PricingRegion;
  label: string;
  currencyCode: 'INR' | 'EUR' | 'USD';
  currencySymbol: '₹' | '€' | '$';
  freeFormatted: string;
  oneTimeAmount: number;
  oneTimeFormatted: string;
  monthlyAmount: number;
  monthlyFormatted: string;
  freeMockCount: number;
  paymentMethodsNote: string;
}

const EUROZONE_COUNTRIES = new Set([
  'AT',
  'BE',
  'CY',
  'DE',
  'EE',
  'ES',
  'FI',
  'FR',
  'GR',
  'HR',
  'IE',
  'IT',
  'LT',
  'LU',
  'LV',
  'MT',
  'NL',
  'PT',
  'SI',
  'SK',
]);

export const PRICING_BY_REGION: Record<PricingRegion, RegionalPricing> = {
  IN: {
    region: 'IN',
    label: 'India (INR)',
    currencyCode: 'INR',
    currencySymbol: '₹',
    freeFormatted: '₹0',
    oneTimeAmount: 500,
    oneTimeFormatted: '₹500',
    monthlyAmount: 250,
    monthlyFormatted: '₹250',
    freeMockCount: 2,
    paymentMethodsNote: 'UPI, Razorpay, PhonePe & Cards (Payment gateway integration coming soon)',
  },
  EU: {
    region: 'EU',
    label: 'Europe (EUR)',
    currencyCode: 'EUR',
    currencySymbol: '€',
    freeFormatted: '€0',
    // Converted from $30 USD / $10 USD (~0.92 EUR/USD)
    oneTimeAmount: 28,
    oneTimeFormatted: '€28',
    monthlyAmount: 9,
    monthlyFormatted: '€9',
    freeMockCount: 2,
    paymentMethodsNote: 'Cards, SEPA & Apple Pay via Paddle / Dodo Payments (Coming soon)',
  },
  GLOBAL: {
    region: 'GLOBAL',
    label: 'Global (USD)',
    currencyCode: 'USD',
    currencySymbol: '$',
    freeFormatted: '$0',
    oneTimeAmount: 30,
    oneTimeFormatted: '$30',
    monthlyAmount: 10,
    monthlyFormatted: '$10',
    freeMockCount: 2,
    paymentMethodsNote: 'Cards, Apple Pay & PayPal via Paddle / Dodo Payments (Coming soon)',
  },
};

export function resolvePricingRegion(countryCode?: string | null): PricingRegion {
  const code = (countryCode || '').trim().toUpperCase();
  if (code === 'IN') return 'IN';
  if (EUROZONE_COUNTRIES.has(code)) return 'EU';
  return 'GLOBAL';
}

export function getPricingForCountry(countryCode?: string | null): RegionalPricing {
  return PRICING_BY_REGION[resolvePricingRegion(countryCode)];
}
