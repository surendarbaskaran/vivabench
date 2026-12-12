'use client';

import { useEffect, useState } from 'react';
import { PRICING_BY_REGION, PricingRegion } from '@/lib/pricing/geo';

export default function GeoOneTimePrice() {
  const [price, setPrice] = useState('$30');

  useEffect(() => {
    let active = true;
    void fetch('/api/pricing/geo', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data: { region?: PricingRegion }) => {
        if (!active) return;
        if (data.region && PRICING_BY_REGION[data.region]) {
          setPrice(PRICING_BY_REGION[data.region].oneTimeFormatted);
        }
      })
      .catch(() => {
        // default $30
      });
    return () => {
      active = false;
    };
  }, []);

  return <>{price}</>;
}
