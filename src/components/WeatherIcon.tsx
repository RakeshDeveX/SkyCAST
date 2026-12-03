import { useId } from 'react';
import { getWmoWeatherInfo } from '../utils/wmo';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
  animated?: boolean;
}

export function WeatherIcon({
  code,
  isDay = true,
  className = 'h-6 w-6',
  animated = false,
}: WeatherIconProps) {
  const uid = useId().replace(/:/g, '');
  const { category, label } = getWmoWeatherInfo(code);
  const floatCls = animated ? 'animate-float-slow motion-reduce:animate-none' : '';

  const sunGradId = `sun-${uid}`;
  const cloudGradId = `cloud-${uid}`;
  const moonGradId = `moon-${uid}`;

  const renderSvgDefs = () => (
    <defs>
      <linearGradient id={sunGradId} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="100%" stopColor="#f59e0b" />
      </linearGradient>
      <linearGradient id={cloudGradId} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.82" />
      </linearGradient>
      <linearGradient id={moonGradId} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e0e7ff" />
        <stop offset="100%" stopColor="#818cf8" />
      </linearGradient>
    </defs>
  );

  const cloudPath =
    'M19.5 41h24.5a9.5 9.5 0 0 0 1.3-18.9A13.5 13.5 0 0 0 19.3 18.8 11 11 0 0 0 19.5 41Z';

  switch (category) {
    case 'clear':
      return isDay ? (
        <svg
          viewBox="0 0 64 64"
          className={`${className} ${floatCls}`}
          role="img"
          aria-label={label}
        >
          {renderSvgDefs()}
          <circle
            cx="32"
            cy="32"
            r="19"
            fill="rgba(251,191,36,0.12)"
            className={animated ? 'animate-pulse-soft' : ''}
          />
          <g
            className={animated ? 'animate-spin-ultra-slow origin-center' : ''}
            style={{ transformOrigin: '32px 32px' }}
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="32"
                y1="7"
                x2="32"
                y2="12"
                stroke="#fde68a"
                strokeWidth="2.2"
                strokeLinecap="round"
                transform={`rotate(${deg} 32 32)`}
              />
            ))}
          </g>
          <circle cx="32" cy="32" r="12.5" fill={`url(#${sunGradId})`} />
        </svg>
      ) : (
        <svg
          viewBox="0 0 64 64"
          className={`${className} ${floatCls}`}
          role="img"
          aria-label={label}
        >
          {renderSvgDefs()}
          <circle cx="33" cy="32" r="20" fill="rgba(129,140,248,0.10)" />
          <path
            d="M39.5 15.5a16.5 16.5 0 1 0 9.5 28.5 14 14 0 0 1-9.5-28.5Z"
            fill={`url(#${moonGradId})`}
          />
          <circle
            cx="47"
            cy="19"
            r="1.6"
            fill="#e0e7ff"
            className={animated ? 'animate-pulse-soft' : ''}
          />
          <circle
            cx="18"
            cy="18"
            r="1.2"
            fill="#c7d2fe"
            className={animated ? 'animate-pulse-soft' : ''}
          />
        </svg>
      );

    case 'partly-cloudy':
      return isDay ? (
        <svg
          viewBox="0 0 64 64"
          className={`${className} ${floatCls}`}
          role="img"
          aria-label={label}
        >
          {renderSvgDefs()}
          <circle cx="24" cy="24" r="10.5" fill={`url(#${sunGradId})`} />
          <g
            className={animated ? 'animate-spin-ultra-slow' : ''}
            style={{ transformOrigin: '24px 24px' }}
          >
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <line
                key={deg}
                x1="24"
                y1="9"
                x2="24"
                y2="12"
                stroke="#fde68a"
                strokeWidth="1.9"
                strokeLinecap="round"
                transform={`rotate(${deg} 24 24)`}
              />
            ))}
          </g>
          <path
            d="M21 47h25a8.5 8.5 0 0 0 1.2-16.9A12 12 0 0 0 24.1 27a9.8 9.8 0 0 0-3.1 20Z"
            fill={`url(#${cloudGradId})`}
            className={animated ? 'animate-cloud-sway' : ''}
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 64 64"
          className={`${className} ${floatCls}`}
          role="img"
          aria-label={label}
        >
          {renderSvgDefs()}
          <path
            d="M27.5 12.5a12.5 12.5 0 1 0 7.2 21.5 10.6 10.6 0 0 1-7.2-21.5Z"
            fill={`url(#${moonGradId})`}
          />
          <path
            d="M21 47h25a8.5 8.5 0 0 0 1.2-16.9A12 12 0 0 0 24.1 27a9.8 9.8 0 0 0-3.1 20Z"
            fill={`url(#${cloudGradId})`}
            className={animated ? 'animate-cloud-sway' : ''}
          />
        </svg>
      );

    case 'cloudy':
      return (
        <svg
          viewBox="0 0 64 64"
          className={`${className} ${floatCls}`}
          role="img"
          aria-label={label}
        >
          {renderSvgDefs()}
          <path
            d="M28 33h20a7 7 0 0 0 1-13.9 10 10 0 0 0-19.2-2.2A8 8 0 0 0 28 33Z"
            fill="rgba(148,163,184,0.45)"
          />
          <path
            d="M17.5 47h27.5a9.5 9.5 0 0 0 1.3-18.9A13.5 13.5 0 0 0 20.3 24.8 11 11 0 0 0 17.5 47Z"
            fill={`url(#${cloudGradId})`}
            className={animated ? 'animate-cloud-sway' : ''}
          />
        </svg>
      );

    case 'fog':
      return (
        <svg
          viewBox="0 0 64 64"
          className={`${className} ${floatCls}`}
          role="img"
          aria-label={label}
        >
          {renderSvgDefs()}
          <path
            d="M19 37h26a8.5 8.5 0 0 0 1.2-16.9A12 12 0 0 0 23.1 17 9.8 9.8 0 0 0 19 37Z"
            fill={`url(#${cloudGradId})`}
          />
          <line
            x1="15"
            y1="43"
            x2="49"
            y2="43"
            stroke="#cbd5e1"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={animated ? 'animate-fog-drift-1' : ''}
          />
          <line
            x1="20"
            y1="49"
            x2="44"
            y2="49"
            stroke="#94a3b8"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={animated ? 'animate-fog-drift-2' : ''}
          />
        </svg>
      );

    case 'drizzle':
      return (
        <svg
          viewBox="0 0 64 64"
          className={`${className} ${floatCls}`}
          role="img"
          aria-label={label}
        >
          {renderSvgDefs()}
          <path d={cloudPath} fill={`url(#${cloudGradId})`} />
          <line
            x1="24"
            y1="46"
            x2="22"
            y2="52"
            stroke="#67e8f9"
            strokeWidth="2.2"
            strokeLinecap="round"
            className={animated ? 'animate-drop-1' : ''}
          />
          <line
            x1="33"
            y1="46"
            x2="31"
            y2="52"
            stroke="#67e8f9"
            strokeWidth="2.2"
            strokeLinecap="round"
            className={animated ? 'animate-drop-2' : ''}
          />
          <line
            x1="42"
            y1="46"
            x2="40"
            y2="52"
            stroke="#67e8f9"
            strokeWidth="2.2"
            strokeLinecap="round"
            className={animated ? 'animate-drop-3' : ''}
          />
        </svg>
      );

    case 'rain':
      return (
        <svg
          viewBox="0 0 64 64"
          className={`${className} ${floatCls}`}
          role="img"
          aria-label={label}
        >
          {renderSvgDefs()}
          <path d={cloudPath} fill={`url(#${cloudGradId})`} />
          <line
            x1="23"
            y1="45"
            x2="20"
            y2="54"
            stroke="#38bdf8"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={animated ? 'animate-drop-1' : ''}
          />
          <line
            x1="32"
            y1="45"
            x2="29"
            y2="55"
            stroke="#7dd3fc"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={animated ? 'animate-drop-2' : ''}
          />
          <line
            x1="41"
            y1="45"
            x2="38"
            y2="54"
            stroke="#38bdf8"
            strokeWidth="2.4"
            strokeLinecap="round"
            className={animated ? 'animate-drop-3' : ''}
          />
        </svg>
      );

    case 'snow':
      return (
        <svg
          viewBox="0 0 64 64"
          className={`${className} ${floatCls}`}
          role="img"
          aria-label={label}
        >
          {renderSvgDefs()}
          <path d={cloudPath} fill={`url(#${cloudGradId})`} />
          <circle
            cx="23"
            cy="49"
            r="2.2"
            fill="#e0f2fe"
            className={animated ? 'animate-drop-1' : ''}
          />
          <circle
            cx="32"
            cy="52"
            r="2.4"
            fill="#bae6fd"
            className={animated ? 'animate-drop-2' : ''}
          />
          <circle
            cx="41"
            cy="49"
            r="2.2"
            fill="#e0f2fe"
            className={animated ? 'animate-drop-3' : ''}
          />
        </svg>
      );

    case 'storm':
      return (
        <svg
          viewBox="0 0 64 64"
          className={`${className} ${floatCls}`}
          role="img"
          aria-label={label}
        >
          {renderSvgDefs()}
          <path d={cloudPath} fill={`url(#${cloudGradId})`} />
          <path
            d="M34 39l-5 9h5l-3 8 9-11h-5l3-6z"
            fill="#fde047"
            className={animated ? 'animate-bolt-pulse' : ''}
          />
          <line
            x1="21"
            y1="45"
            x2="19"
            y2="51"
            stroke="#7dd3fc"
            strokeWidth="2"
            strokeLinecap="round"
            className={animated ? 'animate-drop-1' : ''}
          />
          <line
            x1="43"
            y1="45"
            x2="41"
            y2="51"
            stroke="#7dd3fc"
            strokeWidth="2"
            strokeLinecap="round"
            className={animated ? 'animate-drop-3' : ''}
          />
        </svg>
      );
  }
}
