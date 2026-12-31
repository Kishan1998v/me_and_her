import { forwardRef, useEffect, useImperativeHandle, useRef, type MutableRefObject } from 'react';

export type StoryAct = 0 | 1 | 2 | 3 | 4 | 5;

export interface StoryCanvasHandle {
  triggerSparkleBurst: (clientX: number, clientY: number) => void;
  launchFirework: (clientX?: number, clientY?: number) => void;
  startCelebration: () => void;
}

interface StoryCanvasProps {
  activeAct: StoryAct;
  scrollVelocityRef: MutableRefObject<number>;
  finaleActive: boolean;
  darkMood?: boolean;
}

interface FloatingHeart {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  depth: number;
  rot: number;
  vRot: number;
  swayPhase: number;
  swaySpeed: number;
  color: string;
  glow: string;
}

interface TrailHeart {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  life: number;
  color: string;
}

interface BurstParticle {
  kind: 'heart' | 'petal' | 'spark';
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  drag: number;
  rot: number;
  vRot: number;
  twinkle: number;
}

interface HeartRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface ConfettiPiece {
  kind: 'heart' | 'ribbon';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  wobble: number;
  color: string;
  alpha: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

const HEART_COLORS = [
  { fill: '#C83E59', glow: 'rgba(200, 62, 89, 0.22)' }, // Romantic Crimson
  { fill: '#D98A9C', glow: 'rgba(217, 138, 156, 0.24)' }, // Rose Gold
  { fill: '#F0BBC6', glow: 'rgba(240, 187, 198, 0.28)' }, // Blush Silk
  { fill: '#D4AF37', glow: 'rgba(212, 175, 55, 0.22)' }, // Champagne Gold
];

const FIREWORK_COLORS = ['#C83E59', '#D98A9C', '#D4AF37', '#F2CCD4', '#EDD47C', '#B82E4B'];
const CONFETTI_COLORS = ['#C83E59', '#D98A9C', '#D4AF37', '#F2CCD4', '#EDD47C'];

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rot: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  const top = size * 0.3;
  ctx.moveTo(0, top);
  ctx.bezierCurveTo(0, 0, -size, 0, -size, top);
  ctx.bezierCurveTo(-size, size * 0.78, 0, size * 1.16, 0, size * 1.42);
  ctx.bezierCurveTo(0, size * 1.16, size, size * 0.78, size, top);
  ctx.bezierCurveTo(size, 0, 0, 0, 0, top);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  flip: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, Math.max(0.28, Math.abs(flip)));
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.85, -size * 0.55, size * 0.9, size * 0.55, 0, size * 0.95);
  ctx.bezierCurveTo(-size * 0.9, size * 0.55, -size * 0.85, -size * 0.55, 0, -size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Love-Heart Keepsake interactive HTML5 Canvas backdrop:
 * - Layered translucent floating hearts (crimson, rose gold, blush, champagne gold)
 * - Tiny fading heart cursor trail
 * - Click-anywhere heart-burst explosions
 * - Heart-shaped fireworks & rose/heart confetti in Act VII Finale
 */
export const StoryCanvas = forwardRef<StoryCanvasHandle, StoryCanvasProps>(
  function StoryCanvas({ activeAct, scrollVelocityRef, finaleActive, darkMood = false }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const activeActRef = useRef<StoryAct>(activeAct);
    const finaleRef = useRef<boolean>(finaleActive);
    const darkMoodRef = useRef<boolean>(darkMood);

    const pointerRef = useRef({
      x: -9999,
      y: -9999,
      lastTrailTime: 0,
      active: false,
    });

    const trailHeartsRef = useRef<TrailHeart[]>([]);
    const burstsRef = useRef<BurstParticle[]>([]);
    const rocketsRef = useRef<HeartRocket[]>([]);
    const confettiRef = useRef<ConfettiPiece[]>([]);
    const ripplesRef = useRef<Ripple[]>([]);

    const burstFnRef = useRef<((x: number, y: number, count?: number) => void) | null>(null);
    const fireworkFnRef = useRef<((x?: number, y?: number) => void) | null>(null);
    const celebrationFnRef = useRef<(() => void) | null>(null);

    useEffect(() => {
      activeActRef.current = activeAct;
    }, [activeAct]);

    useEffect(() => {
      finaleRef.current = finaleActive;
    }, [finaleActive]);

    useEffect(() => {
      darkMoodRef.current = darkMood;
    }, [darkMood]);

    useImperativeHandle(ref, () => ({
      triggerSparkleBurst(clientX: number, clientY: number) {
        burstFnRef.current?.(clientX, clientY, 46);
      },
      launchFirework(clientX?: number, clientY?: number) {
        fireworkFnRef.current?.(clientX, clientY);
      },
      startCelebration() {
        celebrationFnRef.current?.();
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let width = window.innerWidth;
      let height = window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();

      // Layered floating hearts across 3 parallax depths
      const heartCount = prefersReduced ? 18 : width < 768 ? 28 : 46;
      const hearts: FloatingHeart[] = Array.from({ length: heartCount }, (_, i) => {
        const depth = (i % 3) + 1; // 1 = far/small, 2 = mid, 3 = near/soft
        const palette = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.25 * depth * 0.5,
          vy: -(0.22 + Math.random() * 0.32) * (0.65 + depth * 0.28),
          size: depth === 1 ? 4 + Math.random() * 3.5 : depth === 2 ? 7 + Math.random() * 5 : 11 + Math.random() * 8,
          alpha: depth === 1 ? 0.16 + Math.random() * 0.14 : depth === 2 ? 0.14 + Math.random() * 0.16 : 0.08 + Math.random() * 0.11,
          depth,
          rot: (Math.random() - 0.5) * 0.65,
          vRot: (Math.random() - 0.5) * 0.008,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.01 + Math.random() * 0.014,
          color: palette.fill,
          glow: palette.glow,
        };
      });

      const emitHeartBurst = (x: number, y: number, count = 34) => {
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const roll = Math.random();
          const kind: BurstParticle['kind'] =
            roll < 0.58 ? 'heart' : roll < 0.78 ? 'petal' : 'spark';
          const speed = kind === 'spark' ? 2.4 + Math.random() * 5.8 : 1.5 + Math.random() * 4.8;
          const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

          burstsRef.current.push({
            kind,
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - (kind === 'heart' ? 1.8 : 1.0),
            life: 0,
            maxLife: kind === 'heart' ? 58 + Math.random() * 42 : 48 + Math.random() * 38,
            size: kind === 'heart' ? 4 + Math.random() * 4.8 : kind === 'petal' ? 4.5 + Math.random() * 3.8 : 1.6 + Math.random() * 2.4,
            color,
            gravity: kind === 'heart' ? 0.048 : kind === 'petal' ? 0.042 : 0.06,
            drag: 0.96,
            rot: (Math.random() - 0.5) * 0.9,
            vRot: (Math.random() - 0.5) * 0.075,
            twinkle: Math.random() * Math.PI * 2,
          });
        }
        ripplesRef.current.push({ x, y, r: 8, maxR: 138, alpha: 0.52 });
      };

      // Parametric heart-shaped firework burst!
      const explodeHeartFirework = (cx: number, cy: number, color: string) => {
        const count = 34;
        const scale = 0.28 + Math.random() * 0.1;

        for (let i = 0; i < count; i++) {
          const t = (Math.PI * 2 * i) / count;
          // Classic parametric heart equation
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          burstsRef.current.push({
            kind: i % 3 === 0 ? 'heart' : 'spark',
            x: cx,
            y: cy,
            vx: hx * scale,
            vy: hy * scale,
            life: 0,
            maxLife: 76 + Math.random() * 34,
            size: i % 3 === 0 ? 4.2 + Math.random() * 2.2 : 2.1 + Math.random() * 1.6,
            color: i % 4 === 0 ? '#D4AF37' : color,
            gravity: 0.025,
            drag: 0.962,
            rot: (Math.random() - 0.5) * 0.4,
            vRot: (Math.random() - 0.5) * 0.04,
            twinkle: Math.random() * Math.PI * 2,
          });
        }

        // Inner champagne sparkle core
        for (let j = 0; j < 14; j++) {
          const a = Math.random() * Math.PI * 2;
          const s = 0.8 + Math.random() * 2.2;
          burstsRef.current.push({
            kind: 'spark',
            x: cx,
            y: cy,
            vx: Math.cos(a) * s,
            vy: Math.sin(a) * s,
            life: 0,
            maxLife: 54 + Math.random() * 24,
            size: 1.8 + Math.random() * 1.5,
            color: '#EDD47C',
            gravity: 0.032,
            drag: 0.955,
            rot: 0,
            vRot: 0,
            twinkle: Math.random() * Math.PI * 2,
          });
        }
        ripplesRef.current.push({ x: cx, y: cy, r: 10, maxR: 150, alpha: 0.36 });
      };

      const spawnFirework = (targetX?: number, targetY?: number) => {
        const tx = targetX ?? width * (0.14 + Math.random() * 0.72);
        const ty = targetY ?? height * (0.14 + Math.random() * 0.36);
        const startX = tx + (Math.random() - 0.5) * 70;
        const startY = height + 10;
        const frames = 30 + Math.random() * 16;
        rocketsRef.current.push({
          x: startX,
          y: startY,
          vx: (tx - startX) / frames,
          vy: (ty - startY) / frames,
          targetY: ty,
          color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
          trail: [],
        });
      };

      const seedConfetti = (count = 52) => {
        for (let i = 0; i < count; i++) {
          confettiRef.current.push({
            kind: Math.random() > 0.35 ? 'heart' : 'ribbon',
            x: Math.random() * width,
            y: -20 - Math.random() * height * 0.6,
            vx: (Math.random() - 0.5) * 1.15,
            vy: 0.85 + Math.random() * 1.45,
            size: 4 + Math.random() * 4.5,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.07,
            wobble: Math.random() * Math.PI * 2,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            alpha: 0.52 + Math.random() * 0.34,
          });
        }
      };

      const startCelebration = () => {
        seedConfetti(prefersReduced ? 24 : 64);
        spawnFirework(width * 0.25, height * 0.24);
        window.setTimeout(() => spawnFirework(width * 0.74, height * 0.22), 260);
        window.setTimeout(() => spawnFirework(width * 0.5, height * 0.18), 540);
        window.setTimeout(() => spawnFirework(width * 0.36, height * 0.32), 980);
        window.setTimeout(() => spawnFirework(width * 0.66, height * 0.28), 1320);
      };

      burstFnRef.current = emitHeartBurst;
      fireworkFnRef.current = spawnFirework;
      celebrationFnRef.current = startCelebration;

      const handlePointerMove = (e: PointerEvent) => {
        const p = pointerRef.current;
        p.x = e.clientX;
        p.y = e.clientY;
        p.active = true;

        const now = performance.now();
        if (!prefersReduced && now - p.lastTrailTime > 38) {
          p.lastTrailTime = now;
          trailHeartsRef.current.push({
            x: e.clientX + (Math.random() - 0.5) * 10,
            y: e.clientY + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -0.6 - Math.random() * 0.9,
            size: 3 + Math.random() * 3.4,
            rot: (Math.random() - 0.5) * 0.7,
            life: 1,
            color: Math.random() > 0.35 ? '#C83E59' : Math.random() > 0.4 ? '#D98A9C' : '#D4AF37',
          });
          if (trailHeartsRef.current.length > 34) {
            trailHeartsRef.current.shift();
          }
        }
      };

      const handlePointerLeave = () => {
        pointerRef.current.active = false;
      };

      const handleClick = (e: MouseEvent) => {
        const target = e.target as HTMLElement | null;
        const isInput = Boolean(target?.closest('input, textarea, select'));
        if (isInput) return;

        // Every click emits a charming little heart burst!
        emitHeartBurst(e.clientX, e.clientY, activeActRef.current === 5 && finaleRef.current ? 28 : 18);

        // In Act VI Finale when opened, clicking non-button background launches a heart firework
        const isInteractive = Boolean(target?.closest('button, a, [role="dialog"]'));
        if (activeActRef.current === 5 && finaleRef.current && !isInteractive) {
          spawnFirework(e.clientX, Math.min(e.clientY, height * 0.62));
        }
      };

      window.addEventListener('resize', resize);
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerleave', handlePointerLeave);
      window.addEventListener('click', handleClick);

      let lastAutoFirework = 0;
      let rafId = 0;

      const render = (now: number) => {
        const act = activeActRef.current;
        const scrollVel = Math.min(Math.abs(scrollVelocityRef.current), 45);
        const scrollDir = scrollVelocityRef.current >= 0 ? 1 : -1;

        // Calmer opacity behind dense reading/calendar sections (Acts III & V)
        const actOpacityScale = act === 4 ? 0.55 : act === 2 ? 0.72 : act === 5 && finaleRef.current ? 1.1 : 0.92;

        ctx.clearRect(0, 0, width, height);

        // Subtle warm blush aura following cursor
        const pointer = pointerRef.current;
        if (pointer.active && pointer.x > -100) {
          const aura = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 130);
          aura.addColorStop(0, 'rgba(200, 62, 89, 0.085)');
          aura.addColorStop(0.5, 'rgba(212, 175, 55, 0.05)');
          aura.addColorStop(1, 'rgba(217, 138, 156, 0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(pointer.x, pointer.y, 130, 0, Math.PI * 2);
          ctx.fill();
        }

        // Layered translucent floating hearts
        for (let i = 0; i < hearts.length; i++) {
          const h = hearts[i];
          h.swayPhase += h.swaySpeed;
          h.rot += h.vRot;

          // Gentle attraction toward cursor
          if (pointer.active) {
            const dx = pointer.x - h.x;
            const dy = pointer.y - h.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 400 && distSq < 28000) {
              const force = (1 - distSq / 28000) * 0.014 * h.depth;
              h.vx += (dx / Math.sqrt(distSq)) * force;
              h.vy += (dy / Math.sqrt(distSq)) * force;
            }
          }

          h.x += h.vx + Math.sin(h.swayPhase) * 0.28 * h.depth * 0.45;
          h.y += h.vy - scrollVel * 0.032 * scrollDir * h.depth;
          h.vx *= 0.985;
          // Restore steady upward float
          const targetVy = -(0.24 + 0.14 * h.depth);
          h.vy += (targetVy - h.vy) * 0.018;

          if (h.y < -36) {
            h.y = height + 30;
            h.x = Math.random() * width;
          } else if (h.y > height + 40) {
            h.y = -30;
            h.x = Math.random() * width;
          }
          if (h.x < -36) h.x = width + 30;
          if (h.x > width + 36) h.x = -30;

          // Soft feathered radial glow on near hearts (never a hard flat circle!)
          const isDark = darkMoodRef.current;
          if (h.depth === 3) {
            const cy = h.y + h.size * 0.55;
            const gr = ctx.createRadialGradient(h.x, cy, 0, h.x, cy, h.size * 2.4);
            gr.addColorStop(0, isDark ? 'rgba(255, 255, 255, 0.25)' : h.glow);
            gr.addColorStop(1, isDark ? 'rgba(255, 255, 255, 0)' : 'rgba(255, 245, 247, 0)');
            ctx.beginPath();
            ctx.fillStyle = gr;
            ctx.globalAlpha = 0.55 * actOpacityScale;
            ctx.arc(h.x, cy, h.size * 2.4, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.globalAlpha = Math.min(1, h.alpha * actOpacityScale * (isDark ? 1.25 : 1));
          ctx.fillStyle = isDark ? '#FFFFFF' : h.color;
          drawHeart(ctx, h.x, h.y, h.size, h.rot);
        }
        ctx.globalAlpha = 1;

        // Cursor trail of tiny fading hearts
        if (trailHeartsRef.current.length > 0) {
          for (let i = trailHeartsRef.current.length - 1; i >= 0; i--) {
            const th = trailHeartsRef.current[i];
            th.life -= 0.028;
            th.x += th.vx;
            th.y += th.vy;
            if (th.life <= 0) {
              trailHeartsRef.current.splice(i, 1);
              continue;
            }
            ctx.save();
            ctx.globalAlpha = th.life * 0.72;
            ctx.fillStyle = th.color;
            drawHeart(ctx, th.x, th.y, th.size * (0.45 + th.life * 0.6), th.rot);
            ctx.restore();
          }
        }

        // Soft blush & gold expanding ripples
        if (ripplesRef.current.length > 0) {
          for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
            const r = ripplesRef.current[i];
            r.r += 3.2;
            r.alpha *= 0.942;

            ctx.strokeStyle = `rgba(200, 62, 89, ${r.alpha.toFixed(3)})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
            ctx.stroke();

            if (r.r > 12) {
              ctx.strokeStyle = `rgba(212, 175, 55, ${(r.alpha * 0.68).toFixed(3)})`;
              ctx.lineWidth = 0.85;
              ctx.beginPath();
              ctx.arc(r.x, r.y, r.r * 0.78, 0, Math.PI * 2);
              ctx.stroke();
            }

            if (r.r > r.maxR || r.alpha < 0.015) {
              ripplesRef.current.splice(i, 1);
            }
          }
        }

        // Act VI Finale: Periodic heart-shaped fireworks & rose/heart confetti
        if (act === 5 && finaleRef.current) {
          if (now - lastAutoFirework > (prefersReduced ? 3600 : 1850)) {
            lastAutoFirework = now;
            spawnFirework();
          }
          if (confettiRef.current.length < (prefersReduced ? 18 : 50) && Math.random() < 0.08) {
            seedConfetti(6);
          }
        }

        // Heart firework rockets
        if (rocketsRef.current.length > 0) {
          for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
            const rk = rocketsRef.current[i];
            rk.trail.push({ x: rk.x, y: rk.y });
            if (rk.trail.length > 9) rk.trail.shift();
            rk.x += rk.vx;
            rk.y += rk.vy;

            for (let t = 1; t < rk.trail.length; t++) {
              ctx.strokeStyle =
                t % 2 === 0
                  ? `rgba(200, 62, 89, ${(t / rk.trail.length) * 0.55})`
                  : `rgba(212, 175, 55, ${(t / rk.trail.length) * 0.5})`;
              ctx.lineWidth = (t / rk.trail.length) * 2.1;
              ctx.beginPath();
              ctx.moveTo(rk.trail[t - 1].x, rk.trail[t - 1].y);
              ctx.lineTo(rk.trail[t].x, rk.trail[t].y);
              ctx.stroke();
            }

            ctx.fillStyle = rk.color;
            ctx.beginPath();
            ctx.arc(rk.x, rk.y, 2.3, 0, Math.PI * 2);
            ctx.fill();

            if (rk.y <= rk.targetY) {
              explodeHeartFirework(rk.x, rk.y, rk.color);
              rocketsRef.current.splice(i, 1);
            }
          }
        }

        // Heart-burst explosions, petals & golden sparks
        if (burstsRef.current.length > 0) {
          for (let i = burstsRef.current.length - 1; i >= 0; i--) {
            const b = burstsRef.current[i];
            b.life += 1;
            b.vx *= b.drag;
            b.vy = b.vy * b.drag + b.gravity;
            b.x += b.vx;
            b.y += b.vy;
            b.rot += b.vRot;
            b.twinkle += 0.22;

            const ratio = 1 - b.life / b.maxLife;
            if (ratio <= 0) {
              burstsRef.current.splice(i, 1);
              continue;
            }

            ctx.save();
            ctx.fillStyle = b.color;
            ctx.globalAlpha = Math.max(0, ratio * (0.76 + Math.sin(b.twinkle) * 0.24));

            if (b.kind === 'heart') {
              drawHeart(ctx, b.x, b.y, b.size * (0.5 + ratio * 0.55), b.rot);
            } else if (b.kind === 'petal') {
              drawPetal(ctx, b.x, b.y, b.size * (0.6 + ratio * 0.4), b.rot, Math.cos(b.twinkle * 0.35));
            } else {
              ctx.beginPath();
              ctx.arc(b.x, b.y, b.size * (0.4 + ratio * 0.7), 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.restore();
          }
        }

        // Falling rose/heart confetti (Act VII)
        if (confettiRef.current.length > 0) {
          for (let i = confettiRef.current.length - 1; i >= 0; i--) {
            const cf = confettiRef.current[i];
            cf.wobble += 0.045;
            cf.x += cf.vx + Math.sin(cf.wobble) * 0.65;
            cf.y += cf.vy;
            cf.rot += cf.vRot;

            ctx.save();
            ctx.globalAlpha = cf.alpha * (finaleRef.current ? 1 : 0.45);
            ctx.fillStyle = cf.color;
            if (cf.kind === 'heart') {
              drawHeart(ctx, cf.x, cf.y, cf.size, cf.rot);
            } else {
              drawPetal(ctx, cf.x, cf.y, cf.size * 1.15, cf.rot, Math.cos(cf.wobble * 1.1));
            }
            ctx.restore();

            if (cf.y > height + 30) {
              if (finaleRef.current && act === 5) {
                cf.y = -22;
                cf.x = Math.random() * width;
              } else {
                confettiRef.current.splice(i, 1);
              }
            }
          }
        }

        rafId = window.requestAnimationFrame(render);
      };

      rafId = window.requestAnimationFrame(render);

      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerleave', handlePointerLeave);
        window.removeEventListener('click', handleClick);
      };
    }, [scrollVelocityRef]);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
      />
    );
  }
);
