'use client';

import { useEffect, useRef } from 'react';
import type { AmbientDensity, AmbientEffect } from '@/types/wedding';

export type CanonicalAmbientEffect =
  | 'sakura'
  | 'rose-petals'
  | 'snow'
  | 'hearts'
  | 'gold-glitter'
  | 'confetti'
  | 'butterflies'
  | 'none';

export function normalizeAmbientEffect(effect: AmbientEffect | undefined): CanonicalAmbientEffect {
  if (!effect || effect === 'none') return 'none';
  if (effect === 'petals') return 'rose-petals';
  if (effect === 'sparkles') return 'gold-glitter';
  return effect;
}

interface AmbientParticlesProps {
  effect: AmbientEffect;
  density?: AmbientDensity;
  /** Render inside a relative container (e.g. Admin phone preview) instead of full viewport */
  contained?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  flip: number;
  flipSpeed: number;
  opacity: number;
  depth: number; // 0.5..1.25 for parallax depth
  color: string;
  secondary: string;
  variant: number;
}

const PALETTES: Record<Exclude<CanonicalAmbientEffect, 'none'>, Array<[string, string]>> = {
  sakura: [
    ['#ffd1dc', '#fff5f7'],
    ['#f8b4c4', '#ffeaf0'],
    ['#f497ad', '#ffdbe5'],
    ['#ffe0e9', '#ffffff'],
  ],
  'rose-petals': [
    ['#c9384a', '#f28b97'],
    ['#a31f34', '#de6574'],
    ['#d95f70', '#f7b2bc'],
    ['#8d182b', '#c94c5d'],
  ],
  snow: [
    ['#ffffff', '#e6f2ff'],
    ['#f4f9ff', '#dcebff'],
    ['#ffffff', '#f7fbff'],
  ],
  hearts: [
    ['#e86f88', '#ffc2cf'],
    ['#d4536f', '#f79eb1'],
    ['#f28da2', '#ffe0e7'],
    ['#c94260', '#f28b9e'],
  ],
  'gold-glitter': [
    ['#f5d78e', '#fff8e1'],
    ['#d8ae56', '#fcebc0'],
    ['#ffe8a3', '#ffffff'],
    ['#c99a3b', '#f2d388'],
  ],
  confetti: [
    ['#e6a3b0', '#f7d6dc'],
    ['#d9b15f', '#f6e4b8'],
    ['#fff4ea', '#ead5c0'],
    ['#c97b8a', '#f2b8c4'],
    ['#98b3a0', '#dce9df'],
  ],
  butterflies: [
    ['#f4b8c8', '#fff0f4'],
    ['#f5dfa0', '#fff9e6'],
    ['#e6c6f5', '#faf0ff'],
    ['#ffd6c9', '#fff4f0'],
  ],
};

function getBaseCount(effect: CanonicalAmbientEffect, width: number, density: AmbientDensity): number {
  if (effect === 'none') return 0;
  const scale = density === 'light' ? 0.6 : density === 'rich' ? 1.55 : 1;
  const isCompact = width < 420;
  const baseByEffect: Record<Exclude<CanonicalAmbientEffect, 'none'>, number> = {
    sakura: isCompact ? 16 : 28,
    'rose-petals': isCompact ? 14 : 24,
    snow: isCompact ? 28 : 52,
    hearts: isCompact ? 12 : 20,
    'gold-glitter': isCompact ? 22 : 40,
    confetti: isCompact ? 22 : 38,
    butterflies: isCompact ? 5 : 8,
  };
  return Math.max(3, Math.round(baseByEffect[effect] * scale));
}

function createParticle(
  effect: Exclude<CanonicalAmbientEffect, 'none'>,
  width: number,
  height: number,
  randomY: boolean
): Particle {
  const palette = PALETTES[effect];
  const [color, secondary] = palette[Math.floor(Math.random() * palette.length)];
  const depth = 0.55 + Math.random() * 0.7;

  const baseSizeMap: Record<Exclude<CanonicalAmbientEffect, 'none'>, [number, number]> = {
    sakura: [7, 13],
    'rose-petals': [8, 15],
    snow: [2.2, 6.5],
    hearts: [7, 13],
    'gold-glitter': [3, 8.5],
    confetti: [6, 11],
    butterflies: [10, 15],
  };
  const [minS, maxS] = baseSizeMap[effect];
  const size = (minS + Math.random() * (maxS - minS)) * depth;

  const isGlitter = effect === 'gold-glitter';
  const isButterfly = effect === 'butterflies';
  const isHeart = effect === 'hearts';

  const vy = isGlitter
    ? (0.12 + Math.random() * 0.22) * depth
    : isButterfly
      ? -(0.28 + Math.random() * 0.35) * depth // butterflies gently flutter upward/across
      : isHeart
        ? -(0.35 + Math.random() * 0.48) * depth // hearts float romantically upward
        : effect === 'snow'
          ? (0.45 + Math.random() * 0.85) * depth
          : effect === 'confetti'
            ? (1.1 + Math.random() * 1.4) * depth
            : (0.62 + Math.random() * 0.92) * depth;

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : vy >= 0 ? -size * 2.5 : height + size * 2.5,
    vx: (Math.random() - 0.5) * (isButterfly ? 0.9 : 0.45),
    vy,
    size,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * (effect === 'confetti' ? 0.08 : 0.025),
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.012 + Math.random() * 0.022,
    swayAmp: effect === 'snow' ? 0.45 : isButterfly ? 1.5 : 0.9,
    flip: Math.random() * Math.PI * 2,
    flipSpeed: isButterfly ? 0.14 + Math.random() * 0.08 : 0.025 + Math.random() * 0.04,
    opacity: isGlitter ? 0.35 + Math.random() * 0.55 : 0.58 + Math.random() * 0.38,
    depth,
    color,
    secondary,
    variant: Math.floor(Math.random() * 3),
  };
}

function drawSakuraPetal(ctx: CanvasRenderingContext2D, p: Particle) {
  const s = p.size;
  const flipScale = 0.35 + Math.abs(Math.cos(p.flip)) * 0.65;
  ctx.scale(1, flipScale);

  const grad = ctx.createRadialGradient(0, -s * 0.2, s * 0.08, 0, 0, s);
  grad.addColorStop(0, p.secondary);
  grad.addColorStop(1, p.color);
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(0, s * 0.65);
  ctx.bezierCurveTo(s * 0.85, s * 0.35, s * 0.9, -s * 0.55, s * 0.26, -s * 0.72);
  ctx.lineTo(0, -s * 0.44); // classic sakura petal notch
  ctx.lineTo(-s * 0.26, -s * 0.72);
  ctx.bezierCurveTo(-s * 0.9, -s * 0.55, -s * 0.85, s * 0.35, 0, s * 0.65);
  ctx.closePath();
  ctx.fill();
}

function drawRosePetal(ctx: CanvasRenderingContext2D, p: Particle) {
  const s = p.size;
  const flipScale = 0.4 + Math.abs(Math.cos(p.flip)) * 0.6;
  ctx.scale(flipScale, 1);

  const grad = ctx.createLinearGradient(-s * 0.5, -s * 0.8, s * 0.5, s * 0.8);
  grad.addColorStop(0, p.secondary);
  grad.addColorStop(0.65, p.color);
  grad.addColorStop(1, '#5e0516');
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(0, -s * 0.82);
  ctx.bezierCurveTo(s * 0.85, -s * 0.62, s * 0.78, s * 0.55, 0, s * 0.82);
  ctx.bezierCurveTo(-s * 0.78, s * 0.55, -s * 0.85, -s * 0.62, 0, -s * 0.82);
  ctx.closePath();
  ctx.fill();
}

function drawSnowflake(ctx: CanvasRenderingContext2D, p: Particle) {
  const s = p.size;
  if (p.variant === 0 && s > 4.2) {
    // Crisp 6-spoke crystal snowflake
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(0.8, s * 0.14);
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -s);
      ctx.moveTo(0, -s * 0.58);
      ctx.lineTo(s * 0.28, -s * 0.8);
      ctx.moveTo(0, -s * 0.58);
      ctx.lineTo(-s * 0.28, -s * 0.8);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }

  // Soft glowing snow orb
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
  grad.addColorStop(0, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.55, p.secondary);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, s, 0, Math.PI * 2);
  ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, p: Particle) {
  const s = p.size * 0.95;
  const grad = ctx.createLinearGradient(0, -s, 0, s);
  grad.addColorStop(0, p.secondary);
  grad.addColorStop(1, p.color);
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(0, s * 0.7);
  ctx.bezierCurveTo(s * 1.15, s * 0.05, s * 1.05, -s * 0.95, 0, -s * 0.25);
  ctx.bezierCurveTo(-s * 1.05, -s * 0.95, -s * 1.15, s * 0.05, 0, s * 0.7);
  ctx.closePath();
  ctx.fill();

  // Tiny gloss dot
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(-s * 0.32, -s * 0.22, s * 0.14, 0, Math.PI * 2);
  ctx.fill();
}

function drawGoldGlitter(ctx: CanvasRenderingContext2D, p: Particle, time: number) {
  const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.0028 + p.swayPhase));
  const s = p.size * (0.65 + twinkle * 0.55);
  ctx.globalAlpha = p.opacity * twinkle;

  if (p.variant === 0) {
    // 4-point star sparkle
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.4);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, p.secondary);
    grad.addColorStop(1, p.color);
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(0, -s * 1.35);
    ctx.quadraticCurveTo(s * 0.18, -s * 0.18, s * 1.35, 0);
    ctx.quadraticCurveTo(s * 0.18, s * 0.18, 0, s * 1.35);
    ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s * 1.35, 0);
    ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s * 1.35);
    ctx.closePath();
    ctx.fill();
  } else {
    // Warm bokeh dot
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, p.color);
    grad.addColorStop(1, 'rgba(245,215,142,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawConfetti(ctx: CanvasRenderingContext2D, p: Particle) {
  const s = p.size;
  const flipY = Math.cos(p.flip);
  ctx.scale(1, Math.max(0.22, Math.abs(flipY)));
  ctx.fillStyle = flipY >= 0 ? p.color : p.secondary;

  if (p.variant === 0) {
    // Ribbon strip
    ctx.fillRect(-s * 0.65, -s * 0.22, s * 1.3, s * 0.44);
  } else if (p.variant === 1) {
    // Diamond foil
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.6);
    ctx.lineTo(s * 0.52, 0);
    ctx.lineTo(0, s * 0.6);
    ctx.lineTo(-s * 0.52, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    // Dot confetti
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.38, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawButterfly(ctx: CanvasRenderingContext2D, p: Particle) {
  const s = p.size;
  const wingFlap = 0.25 + 0.75 * Math.abs(Math.sin(p.flip));

  // Luminous soft glow
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.2);
  glow.addColorStop(0, 'rgba(255,255,255,0.45)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, s * 1.2, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s);
  grad.addColorStop(0, p.secondary);
  grad.addColorStop(1, p.color);
  ctx.fillStyle = grad;

  // Left wing
  ctx.save();
  ctx.scale(wingFlap, 1);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-s * 0.85, -s * 0.95, -s * 1.25, -s * 0.1, -s * 0.55, s * 0.25);
  ctx.bezierCurveTo(-s * 0.95, s * 0.55, -s * 0.4, s * 0.95, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Right wing
  ctx.save();
  ctx.scale(-wingFlap, 1);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-s * 0.85, -s * 0.95, -s * 1.25, -s * 0.1, -s * 0.55, s * 0.25);
  ctx.bezierCurveTo(-s * 0.95, s * 0.55, -s * 0.4, s * 0.95, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Tiny body
  ctx.fillStyle = '#8b6f75';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.06, s * 0.08, s * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function AmbientParticles({
  effect,
  density = 'medium',
  contained = false,
}: AmbientParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const normalized = normalizeAmbientEffect(effect);

  useEffect(() => {
    if (normalized === 'none') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let rafId = 0;
    let running = true;

    const resize = () => {
      const parent = canvas.parentElement;
      const nextW = contained && parent ? parent.clientWidth : window.innerWidth;
      const nextH = contained && parent ? parent.clientHeight : window.innerHeight;
      if (nextW <= 0 || nextH <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = nextW;
      height = nextH;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = getBaseCount(normalized, width, density);
      particles = Array.from({ length: targetCount }, () =>
        createParticle(normalized, width, height, true)
      );
    };

    resize();

    const ro = contained && canvas.parentElement ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', resize);

    const draw = (time: number) => {
      if (!running) return;
      if (!document.hidden && width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.swayPhase += p.swaySpeed;
          p.flip += p.flipSpeed;
          p.angle += p.spin;
          p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp * p.depth;
          p.y += p.vy;

          // Wrap horizontally
          if (p.x < -p.size * 2) p.x = width + p.size * 2;
          if (p.x > width + p.size * 2) p.x = -p.size * 2;

          // Recycle vertically
          if (p.vy >= 0 && p.y > height + p.size * 2.5) {
            particles[i] = createParticle(normalized, width, height, false);
            continue;
          }
          if (p.vy < 0 && p.y < -p.size * 2.5) {
            particles[i] = createParticle(normalized, width, height, false);
            continue;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          if (normalized !== 'hearts' && normalized !== 'butterflies' && normalized !== 'snow') {
            ctx.rotate(p.angle);
          } else if (normalized === 'butterflies') {
            ctx.rotate(Math.sin(p.swayPhase) * 0.25);
          }
          ctx.globalAlpha = p.opacity;

          switch (normalized) {
            case 'sakura':
              drawSakuraPetal(ctx, p);
              break;
            case 'rose-petals':
              drawRosePetal(ctx, p);
              break;
            case 'snow':
              drawSnowflake(ctx, p);
              break;
            case 'hearts':
              drawHeart(ctx, p);
              break;
            case 'gold-glitter':
              drawGoldGlitter(ctx, p, time);
              break;
            case 'confetti':
              drawConfetti(ctx, p);
              break;
            case 'butterflies':
              drawButterfly(ctx, p);
              break;
          }

          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      running = false;
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [normalized, density, contained]);

  if (normalized === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={
        contained
          ? 'pointer-events-none absolute inset-0 w-full h-full z-20'
          : 'pointer-events-none fixed inset-0 w-screen h-screen z-20'
      }
    />
  );
}
