import type { WeatherCategory } from '../types/weather';

export type WeatherEffect = 'stars' | 'summer' | 'clouds' | 'rain' | 'snow' | 'storm';

export interface WeatherTheme {
  gradientStyle: string;
  orbPrimary: string;
  orbSecondary: string;
  shadowTint: string;
  effect: WeatherEffect;
}

export function getWeatherTheme(
  category: WeatherCategory,
  isDay: boolean,
  tempC?: number
): WeatherTheme {
  // 1. Storm & Rain
  if (category === 'storm') {
    return {
      gradientStyle:
        'linear-gradient(135deg, #060714 0%, #110f29 36%, #191538 68%, #070817 100%)',
      orbPrimary: 'rgba(139, 92, 246, 0.18)',
      orbSecondary: 'rgba(56, 189, 248, 0.13)',
      shadowTint: 'rgba(4, 5, 16, 0.58)',
      effect: 'storm',
    };
  }

  if (category === 'rain' || category === 'drizzle') {
    return {
      gradientStyle:
        'linear-gradient(135deg, #050d1a 0%, #0b1d33 36%, #112a46 68%, #06101f 100%)',
      orbPrimary: 'rgba(56, 189, 248, 0.18)',
      orbSecondary: 'rgba(37, 99, 235, 0.16)',
      shadowTint: 'rgba(3, 9, 20, 0.55)',
      effect: 'rain',
    };
  }

  // 2. Cold / Snow (active snow or cold <= 8°C)
  if (category === 'snow' || (tempC !== undefined && tempC <= 8)) {
    return {
      gradientStyle:
        'linear-gradient(135deg, #06101e 0%, #0e2138 36%, #16304e 68%, #071324 100%)',
      orbPrimary: 'rgba(186, 230, 253, 0.20)',
      orbSecondary: 'rgba(56, 189, 248, 0.15)',
      shadowTint: 'rgba(4, 11, 24, 0.52)',
      effect: 'snow',
    };
  }

  // 3. Summer / Warm Sunny (clear day, or warm >= 24°C)
  const isSummerCondition =
    (category === 'clear' && isDay) ||
    (tempC !== undefined && tempC >= 24 && isDay && category !== 'fog') ||
    (tempC !== undefined && tempC >= 28 && category === 'clear');

  if (isSummerCondition) {
    return {
      gradientStyle:
        'linear-gradient(135deg, #061428 0%, #0d2544 36%, #143258 68%, #07162b 100%)',
      orbPrimary: 'rgba(251, 191, 36, 0.19)',
      orbSecondary: 'rgba(56, 189, 248, 0.16)',
      shadowTint: 'rgba(4, 12, 28, 0.5)',
      effect: 'summer',
    };
  }

  // 4. Cloudy / Fog
  if (category === 'cloudy' || category === 'fog' || category === 'partly-cloudy') {
    return {
      gradientStyle:
        'linear-gradient(135deg, #070e1b 0%, #101c2e 36%, #17273e 68%, #08101d 100%)',
      orbPrimary: 'rgba(148, 163, 184, 0.16)',
      orbSecondary: 'rgba(59, 130, 246, 0.13)',
      shadowTint: 'rgba(4, 8, 18, 0.55)',
      effect: 'clouds',
    };
  }

  // 5. Clear Night
  return {
    gradientStyle:
      'linear-gradient(135deg, #030816 0%, #091733 36%, #0f234a 68%, #040a1a 100%)',
    orbPrimary: 'rgba(59, 130, 246, 0.17)',
    orbSecondary: 'rgba(99, 102, 241, 0.15)',
    shadowTint: 'rgba(2, 6, 18, 0.58)',
    effect: 'stars',
  };
}
