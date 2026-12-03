import { useMemo } from 'react';
import type { WeatherTheme } from '../utils/theme';

interface AnimatedBackdropProps {
  theme: WeatherTheme;
}

export function AnimatedBackdrop({ theme }: AnimatedBackdropProps) {
  const particles = useMemo(
    () =>
      Array.from({ length: 48 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 2.15 + (idx % 5) * 2.9) % 98}%`,
        top: `${(idx * 5.7 + (idx % 7) * 3.8) % 94}%`,
        delay: `${(idx % 11) * 0.35}s`,
        duration:
          theme.effect === 'rain' || theme.effect === 'storm'
            ? `${0.7 + (idx % 6) * 0.18}s`
            : theme.effect === 'snow'
              ? `${6 + (idx % 6) * 1.35}s`
              : theme.effect === 'summer'
                ? `${7 + (idx % 5) * 1.4}s`
                : `${2.8 + (idx % 5) * 0.75}s`,
        size: idx % 4 === 0 ? 3.5 : idx % 2 === 0 ? 2.5 : 1.5,
        height: 42 + (idx % 5) * 16,
        opacity: idx % 3 === 0 ? 0.65 : 0.35,
      })),
    [theme.effect]
  );

  const ripples = useMemo(
    () =>
      Array.from({ length: 8 }, (_, idx) => ({
        id: idx,
        left: `${8 + idx * 12}%`,
        bottom: `${2 + (idx % 3) * 3}%`,
        delay: `${idx * 0.45}s`,
      })),
    []
  );

  return (
    <div
      aria-hidden="true"
      className="animate-color-slide motion-reduce:animate-none pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-all duration-1000"
      style={{
        backgroundImage: theme.gradientStyle,
        backgroundSize: '240% 240%',
      }}
    >
      {/* Sweeping dark atmospheric shadow clouds moving across lit navy backdrop */}
      <div
        className="animate-shadow-drift motion-reduce:animate-none absolute -left-36 top-[-16%] h-[72vh] w-[82vw] rounded-full blur-[80px]"
        style={{
          background:
            'radial-gradient(circle, rgba(0, 2, 10, 0.85) 0%, rgba(2, 8, 24, 0.62) 52%, transparent 76%)',
        }}
      />
      <div
        className="animate-shadow-drift-reverse motion-reduce:animate-none absolute -right-36 bottom-[-18%] h-[74vh] w-[84vw] rounded-full blur-[90px]"
        style={{
          background:
            'radial-gradient(circle, rgba(0, 2, 10, 0.88) 0%, rgba(2, 8, 24, 0.65) 52%, transparent 76%)',
        }}
      />
      <div
        className="animate-pulse-soft motion-reduce:animate-none absolute left-[18%] top-[20%] h-[58vh] w-[62vw] rounded-full blur-[100px]"
        style={{
          background:
            'radial-gradient(circle, rgba(0, 2, 10, 0.72) 0%, rgba(4, 12, 32, 0.35) 58%, transparent 78%)',
        }}
      />

      {/* Ambient colored light orbs contrasting against the drifting shadows */}
      <div
        className="animate-orb-drift motion-reduce:animate-none absolute -left-20 -top-24 h-[500px] w-[500px] rounded-full blur-3xl transition-colors duration-1000"
        style={{ backgroundColor: theme.orbPrimary }}
      />
      <div
        className="animate-orb-drift-reverse motion-reduce:animate-none absolute -bottom-28 -right-20 h-[540px] w-[540px] rounded-full blur-3xl transition-colors duration-1000"
        style={{ backgroundColor: theme.orbSecondary }}
      />

      {/* Soft twilight horizon depth */}
      <div
        className="absolute inset-x-0 bottom-0 h-72"
        style={{
          background: 'linear-gradient(to top, rgba(3, 8, 22, 0.78), transparent)',
        }}
      />

      {/* Twinkling starfield (clear night) */}
      {theme.effect === 'stars' && (
        <>
          <div
            className="animate-pulse-soft motion-reduce:animate-none absolute right-[12%] top-[9%] h-44 w-44 rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(199,210,254,0.14) 0%, rgba(99,102,241,0.04) 55%, transparent 75%)',
            }}
          />
          {particles.slice(0, 32).map((p) => (
            <span
              key={p.id}
              className="animate-pulse-soft motion-reduce:animate-none absolute rounded-full bg-sky-100"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                opacity: p.opacity,
                animationDelay: p.delay,
                animationDuration: p.duration,
                boxShadow: p.size >= 3 ? '0 0 8px rgba(224, 242, 254, 0.75)' : undefined,
              }}
            />
          ))}
        </>
      )}

      {/* Rain & Storm animation */}
      {(theme.effect === 'rain' || theme.effect === 'storm') && (
        <>
          {particles.map((p) => (
            <span
              key={p.id}
              className="animate-rain-fall motion-reduce:hidden absolute -top-20 bg-gradient-to-b from-transparent via-sky-200/45 to-sky-100/10"
              style={{
                left: p.left,
                width: p.id % 4 === 0 ? '1.5px' : '1px',
                height: `${p.height}px`,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          ))}
          {ripples.map((r) => (
            <span
              key={r.id}
              className="animate-rain-ripple motion-reduce:hidden absolute h-3 w-12 rounded-full border border-sky-200/25"
              style={{
                left: r.left,
                bottom: r.bottom,
                animationDelay: r.delay,
              }}
            />
          ))}
          {theme.effect === 'storm' && (
            <div className="animate-lightning-flash motion-reduce:hidden absolute inset-0 bg-indigo-100 mix-blend-screen" />
          )}
        </>
      )}

      {/* Cold / Snow animation */}
      {theme.effect === 'snow' && (
        <>
          <div
            className="animate-pulse-soft motion-reduce:animate-none absolute inset-x-0 top-0 h-56 blur-3xl"
            style={{
              background:
                'radial-gradient(ellipse at top, rgba(186,230,253,0.10) 0%, transparent 70%)',
            }}
          />
          {particles.map((p) => (
            <span
              key={p.id}
              className="animate-snow-fall motion-reduce:hidden absolute -top-8 rounded-full bg-sky-50/75"
              style={{
                left: p.left,
                width: `${p.size + 2}px`,
                height: `${p.size + 2}px`,
                filter: p.id % 3 === 0 ? 'blur(1px)' : 'blur(0.2px)',
                boxShadow: p.id % 4 === 0 ? '0 0 10px rgba(224,242,254,0.55)' : undefined,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          ))}
        </>
      )}

      {/* Summer animation */}
      {theme.effect === 'summer' && (
        <>
          <div
            className="animate-summer-shimmer motion-reduce:animate-none absolute right-[4%] top-[2%] h-96 w-96 rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(251,191,36,0.22) 0%, rgba(245,158,11,0.09) 45%, transparent 72%)',
            }}
          />
          <div
            className="animate-spin-ultra-slow motion-reduce:animate-none absolute right-[7%] top-[6%] h-64 w-64 rounded-full border border-amber-300/10"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.06) 25deg, transparent 55deg, rgba(251,191,36,0.05) 120deg, transparent 155deg, rgba(251,191,36,0.06) 240deg, transparent 285deg)',
            }}
          />
          {particles.slice(0, 26).map((p) => (
            <span
              key={p.id}
              className="animate-summer-rise motion-reduce:hidden absolute bottom-0 rounded-full bg-amber-200/55"
              style={{
                left: p.left,
                width: `${p.size + 1}px`,
                height: `${p.size + 1}px`,
                boxShadow: '0 0 10px rgba(251, 191, 36, 0.5)',
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          ))}
        </>
      )}

      {/* Cloudy / Mist drifting shadow bands */}
      {theme.effect === 'clouds' && (
        <>
          <div className="animate-cloud-drift motion-reduce:animate-none absolute left-[8%] top-14 h-72 w-[62vw] max-w-2xl rounded-full bg-slate-200/[0.04] blur-3xl" />
          <div className="animate-orb-drift-reverse motion-reduce:animate-none absolute right-[6%] top-1/3 h-64 w-[52vw] max-w-xl rounded-full bg-slate-300/[0.03] blur-3xl" />
        </>
      )}
    </div>
  );
}
