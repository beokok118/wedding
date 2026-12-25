'use client';

import type { AmbientEffect } from '@/types/wedding';

interface ParticleConfig {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
  alt: boolean;
}

const PARTICLES: ParticleConfig[] = [
  { id: 1, left: '6%', top: '12%', size: 12, duration: '11s', delay: '0s', alt: false },
  { id: 2, left: '16%', top: '32%', size: 9, duration: '14s', delay: '-2.5s', alt: true },
  { id: 3, left: '26%', top: '65%', size: 13, duration: '12s', delay: '-5s', alt: false },
  { id: 4, left: '38%', top: '18%', size: 10, duration: '15s', delay: '-1.5s', alt: true },
  { id: 5, left: '51%', top: '76%', size: 14, duration: '10.5s', delay: '-6s', alt: false },
  { id: 6, left: '62%', top: '28%', size: 9, duration: '13s', delay: '-3.2s', alt: true },
  { id: 7, left: '72%', top: '54%', size: 11, duration: '12.5s', delay: '-7.4s', alt: false },
  { id: 8, left: '83%', top: '22%', size: 13, duration: '14.5s', delay: '-4.1s', alt: true },
  { id: 9, left: '91%', top: '70%', size: 10, duration: '11.8s', delay: '-8.2s', alt: false },
  { id: 10, left: '11%', top: '82%', size: 11, duration: '13.4s', delay: '-9.3s', alt: true },
  { id: 11, left: '46%', top: '42%', size: 8, duration: '16s', delay: '-10.5s', alt: false },
  { id: 12, left: '77%', top: '86%', size: 12, duration: '12.8s', delay: '-2.1s', alt: true },
];

export function AmbientParticles({ effect }: { effect: AmbientEffect }) {
  if (effect === 'none') return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-20"
      aria-hidden="true"
    >
      {PARTICLES.map((p) => {
        const color = p.alt ? 'var(--w-particle-2)' : 'var(--w-particle-1)';

        if (effect === 'sparkles') {
          return (
            <span
              key={p.id}
              className="sparkle-item absolute"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                animationDuration: `${parseFloat(p.duration) * 0.45}s`,
                animationDelay: p.delay,
                color,
              }}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <path d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z" />
              </svg>
            </span>
          );
        }

        if (effect === 'hearts') {
          return (
            <span
              key={p.id}
              className="petal-item absolute -top-6"
              style={{
                left: p.left,
                width: p.size,
                height: p.size,
                animationDuration: p.duration,
                animationDelay: p.delay,
                color,
              }}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full opacity-75">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </span>
          );
        }

        // Default: petals
        return (
          <span
            key={p.id}
            className="petal-item absolute -top-6"
            style={{
              left: p.left,
              width: p.size,
              height: p.size * 1.35,
              borderRadius: '60% 40% 70% 30% / 50% 60% 40% 50%',
              backgroundColor: color,
              opacity: 0.65,
              animationDuration: p.duration,
              animationDelay: p.delay,
            }}
          />
        );
      })}
    </div>
  );
}
