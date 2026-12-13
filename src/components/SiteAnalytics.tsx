'use client';

import { usePathname } from 'next/navigation';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { redactAnalyticsUrl, shouldLoadAnalytics } from '@/lib/analyticsPolicy';

/**
 * First-party, cookie-free Vercel Web Analytics on the homepage and
 * allow-listed public information pages only. Every event URL is redacted.
 * Speed Insights remains off the homepage, where secret text is entered.
 * /sent and /s/[id] must never emit analytics events.
 * See src/lib/analyticsPolicy.ts.
 */
export default function SiteAnalytics() {
  const pathname = usePathname();
  // Never in development: no analytics while working locally.
  if (process.env.NODE_ENV !== 'production') return null;
  if (!shouldLoadAnalytics(pathname)) return null;

  return (
    <>
      <Analytics
        beforeSend={(event) => {
          const url = redactAnalyticsUrl(event.url);
          return url ? { ...event, url } : null;
        }}
      />
      {pathname !== '/' && (
        <SpeedInsights
          beforeSend={(event) => {
            const url = redactAnalyticsUrl(event.url);
            // The SDK may survive SPA navigation; never send homepage performance.
            return url && new URL(url).pathname !== '/' ? { ...event, url } : null;
          }}
        />
      )}
    </>
  );
}
