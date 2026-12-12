import { NextRequest, NextResponse } from 'next/server';
import { getPricingForCountry, resolvePricingRegion } from '@/lib/pricing/geo';

export async function GET(req: NextRequest) {
  const override = req.nextUrl.searchParams.get('country');
  const headerCountry =
    req.headers.get('x-vercel-ip-country') ||
    req.headers.get('cf-ipcountry') ||
    req.headers.get('x-country-code') ||
    null;

  const countryCode = (override || headerCountry || 'US').toUpperCase();
  const region = resolvePricingRegion(countryCode);
  const pricing = getPricingForCountry(countryCode);

  return NextResponse.json(
    {
      countryCode,
      region,
      detectedBy: override ? 'override' : headerCountry ? 'ip' : 'default',
      pricing,
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
