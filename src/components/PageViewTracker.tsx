'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackEvent } from '@/lib/analytics';

export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    trackEvent('page_view', {
      metadata: {
        referrer: typeof document !== 'undefined' ? document.referrer || null : null,
      },
    });
  }, [pathname]);

  return null;
}
