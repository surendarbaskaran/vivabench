'use client';

interface BrandLoaderProps {
  label?: string;
  fullScreen?: boolean;
}

export default function BrandLoader({
  label = 'Loading vocabench...',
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
          src="/brand/vocabench-loader.gif"
          alt="vocabench animated voice waveform"
          className="brand-loader-img brand-light-only"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/vocabench-loader-dark.gif"
          alt="vocabench animated voice waveform"
          className="brand-loader-img brand-dark-only"
        />
        <p className="brand-loader-label">{label}</p>
      </div>
    </div>
  );
}
