import { Compass, Loader2, MapPin, Search, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { searchCities } from '../services/geocodingApi';
import type { CityLocation } from '../types/weather';

interface SearchBarProps {
  onSelectCity: (city: CityLocation) => void;
}

const FEATURED_CITIES: CityLocation[] = [
  {
    id: '2643743',
    name: 'London',
    country: 'United Kingdom',
    admin1: 'England',
    countryCode: 'GB',
    latitude: 51.5085,
    longitude: -0.1257,
    timezone: 'Europe/London',
  },
  {
    id: '1850147',
    name: 'Tokyo',
    country: 'Japan',
    admin1: 'Tokyo',
    countryCode: 'JP',
    latitude: 35.6895,
    longitude: 139.6917,
    timezone: 'Asia/Tokyo',
  },
  {
    id: '5128581',
    name: 'New York',
    country: 'United States',
    admin1: 'New York',
    countryCode: 'US',
    latitude: 40.7143,
    longitude: -74.006,
    timezone: 'America/New_York',
  },
  {
    id: '2988507',
    name: 'Paris',
    country: 'France',
    admin1: 'Île-de-France',
    countryCode: 'FR',
    latitude: 48.8534,
    longitude: 2.3488,
    timezone: 'Europe/Paris',
  },
  {
    id: '1275339',
    name: 'Mumbai',
    country: 'India',
    admin1: 'Maharashtra',
    countryCode: 'IN',
    latitude: 19.0728,
    longitude: 72.8826,
    timezone: 'Asia/Kolkata',
  },
];

export function SearchBar({ onSelectCity }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const debouncedQuery = useDebounce(query, 280);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError(null);
      setHighlightedIndex(-1);
      return;
    }

    const controller = new AbortController();
    setSearching(true);
    setSearchError(null);

    searchCities(trimmed, controller.signal)
      .then((cities) => {
        if (!controller.signal.aborted) {
          setResults(cities);
          setHighlightedIndex(cities.length > 0 ? 0 : -1);
          setIsOpen(true);
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setSearchError(
          !navigator.onLine
            ? 'Offline — cannot search cities right now.'
            : 'Unable to reach city search service.'
        );
        setResults([]);
        setIsOpen(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleGlobalShortcut = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;
      event.preventDefault();
      inputRef.current?.focus();
      setIsOpen(true);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleGlobalShortcut);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleGlobalShortcut);
    };
  }, []);

  const handleChoose = (city: CityLocation) => {
    onSelectCity(city);
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setHighlightedIndex(-1);
    inputRef.current?.blur();
  };

  const trimmedQuery = query.trim();
  const showQuickPicks = isOpen && trimmedQuery.length < 2;
  const showSearchResults = isOpen && trimmedQuery.length >= 2;
  const activeList = showSearchResults ? results : showQuickPicks ? FEATURED_CITIES : [];

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && event.key === 'ArrowDown') {
      setIsOpen(true);
      return;
    }

    if (event.key === 'Escape') {
      setIsOpen(false);
      return;
    }

    if (!isOpen || activeList.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % activeList.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? activeList.length - 1 : prev - 1));
    } else if (event.key === 'Enter' && highlightedIndex >= 0 && activeList[highlightedIndex]) {
      event.preventDefault();
      handleChoose(activeList[highlightedIndex]);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-300/70"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search any city worldwide…"
          aria-label="Search for a city"
          aria-autocomplete="list"
          aria-expanded={showSearchResults || showQuickPicks}
          aria-controls={listboxId}
          aria-activedescendant={
            highlightedIndex >= 0 ? `${listboxId}-opt-${highlightedIndex}` : undefined
          }
          className="min-h-[42px] w-full rounded-2xl bg-slate-900/75 pl-10 pr-10 text-base font-light tracking-wide text-white shadow-md placeholder:text-slate-300/50 transition-all duration-200 focus:bg-slate-900/90 focus:outline-none focus:ring-2 focus:ring-sky-400/30 sm:bg-slate-900/60 sm:backdrop-blur-md"
        />

        {searching ? (
          <Loader2
            className="absolute right-3.5 h-4 w-4 animate-spin text-sky-300"
            aria-label="Searching cities"
          />
        ) : query.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults([]);
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-xl text-slate-300/80 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-sky-400/40"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute right-3 hidden rounded-lg border border-slate-400/15 bg-slate-800/60 px-1.5 py-0.5 text-[10px] font-light text-slate-300/70 sm:inline-block"
          >
            /
          </kbd>
        )}
      </div>

      {(showSearchResults || showQuickPicks) && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={showQuickPicks ? 'Featured cities' : 'City suggestions'}
          className="animate-fade-in absolute left-0 right-0 top-[calc(100%+8px)] z-50 max-h-80 overflow-y-auto rounded-[22px] border border-sky-300/[0.14] bg-[#071126]/98 p-1.5 shadow-2xl sm:bg-[#071126]/95 sm:backdrop-blur-md"
        >
          {showQuickPicks ? (
            <>
              <div className="flex items-center gap-1.5 px-3 pb-1 pt-1.5 text-[11px] font-light uppercase tracking-[0.18em] text-slate-300/65">
                <Compass className="h-3 w-3 text-sky-300/80" aria-hidden="true" />
                <span>Featured Destinations</span>
              </div>
              {FEATURED_CITIES.map((city, idx) => {
                const isHighlighted = idx === highlightedIndex;
                return (
                  <button
                    key={city.id}
                    id={`${listboxId}-opt-${idx}`}
                    role="option"
                    aria-selected={isHighlighted}
                    type="button"
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => handleChoose(city)}
                    className={`flex min-h-[42px] w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2 text-left transition-colors duration-150 ${
                      isHighlighted
                        ? 'bg-white/12 text-white'
                        : 'text-slate-100 hover:bg-white/[0.08]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-300/85" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="truncate text-base font-normal text-white">{city.name}</p>
                        <p className="truncate text-xs font-light text-slate-300/75">
                          {city.admin1}, {city.country}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-light tracking-wider text-slate-400">
                      {city.countryCode}
                    </span>
                  </button>
                );
              })}
            </>
          ) : searchError ? (
            <p className="px-3.5 py-3 text-sm font-light text-rose-200">{searchError}</p>
          ) : searching && results.length === 0 ? (
            <p className="px-3.5 py-3 text-sm font-light text-slate-300">Searching cities…</p>
          ) : results.length === 0 ? (
            <p className="px-3.5 py-3 text-sm font-light text-slate-300">
              No matching cities found for &ldquo;{trimmedQuery}&rdquo;.
            </p>
          ) : (
            results.map((city, idx) => {
              const isHighlighted = idx === highlightedIndex;
              const subtitle = [city.admin1, city.country].filter(Boolean).join(', ');
              return (
                <button
                  key={`${city.id}-${city.latitude}-${city.longitude}`}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={isHighlighted}
                  type="button"
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => handleChoose(city)}
                  className={`flex min-h-[42px] w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2 text-left transition-colors duration-150 ${
                    isHighlighted
                      ? 'bg-white/12 text-white'
                      : 'text-slate-100 hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-300/85" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate text-base font-normal text-white">{city.name}</p>
                      {subtitle && (
                        <p className="truncate text-xs font-light text-slate-300/75">{subtitle}</p>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-light text-slate-400">
                    {city.latitude.toFixed(2)}, {city.longitude.toFixed(2)}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
