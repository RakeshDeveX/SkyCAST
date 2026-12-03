import { Bookmark, BookmarkCheck, MapPin, X } from 'lucide-react';
import type { CityLocation } from '../types/weather';

interface SavedCitiesBarProps {
  savedCities: CityLocation[];
  activeCity: CityLocation | null;
  isActiveCitySaved: boolean;
  onToggleSaveActive: () => void;
  onSelectCity: (city: CityLocation) => void;
  onRemoveCity: (cityId: string) => void;
}

export function SavedCitiesBar({
  savedCities,
  activeCity,
  isActiveCitySaved,
  onToggleSaveActive,
  onSelectCity,
  onRemoveCity,
}: SavedCitiesBarProps) {
  return (
    <section
      aria-label="Saved and recent cities"
      className="animate-fade-in scrollbar-none -mx-1 flex flex-nowrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
    >
      {activeCity && (
        <button
          type="button"
          onClick={onToggleSaveActive}
          aria-pressed={isActiveCitySaved}
          className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-4 py-1.5 text-sm font-light tracking-wide shadow-md transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-sky-400/40 ${
            isActiveCitySaved
              ? 'bg-amber-400/14 text-amber-200 hover:bg-amber-400/22'
              : 'bg-slate-900/55 text-slate-200 hover:bg-slate-800/70'
          }`}
        >
          {isActiveCitySaved ? (
            <BookmarkCheck className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          ) : (
            <Bookmark className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
          )}
          <span>{isActiveCitySaved ? 'Saved City' : `Save ${activeCity.name}`}</span>
        </button>
      )}

      {savedCities.length > 0 ? (
        savedCities.map((city) => {
          const isSelected =
            activeCity &&
            (activeCity.id === city.id ||
              (Math.abs(activeCity.latitude - city.latitude) < 0.02 &&
                Math.abs(activeCity.longitude - city.longitude) < 0.02));

          return (
            <div
              key={city.id}
              className={`inline-flex min-h-[40px] shrink-0 items-center rounded-full pl-3.5 pr-1 text-sm font-light tracking-wide shadow-md transition-all duration-200 ${
                isSelected
                  ? 'bg-sky-400/18 text-white shadow-[0_6px_22px_-6px_rgba(56,189,248,0.45)]'
                  : 'bg-slate-900/50 text-slate-200/90 hover:bg-slate-800/65'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectCity(city)}
                className="inline-flex min-h-[34px] items-center gap-1.5 pr-1.5 text-left focus:outline-none"
              >
                <MapPin
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isSelected ? 'text-sky-200' : 'text-sky-300/75'
                  }`}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap">
                  {city.name}
                  {city.countryCode ? `, ${city.countryCode}` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onRemoveCity(city.id)}
                aria-label={`Remove ${city.name} from saved cities`}
                className="flex h-7 w-7 items-center justify-center rounded-full text-slate-300/70 transition hover:bg-slate-700/60 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-400/40"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })
      ) : (
        <span className="shrink-0 text-sm font-light italic text-slate-300/65">
          Pin cities here for instant switching.
        </span>
      )}
    </section>
  );
}
