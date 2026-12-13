'use client';

interface BrandLoaderProps {
  label?: string;
  fullScreen?: boolean;
}

export default function BrandLoader({
  label = 'Loading VocaBench...',
  fullScreen = false,
}: BrandLoaderProps) {
  return (
    <div
      className={`brand-loader-wrap ${fullScreen ? 'brand-loader-fullscreen' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="brand-loader-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/loading-logo.png"
          alt="VocaBench"
          className="brand-loader-img"
        />
        <div className="brand-loader-bars" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <p className="brand-loader-label">{label}</p>
      </div>
    </div>
  );
}
