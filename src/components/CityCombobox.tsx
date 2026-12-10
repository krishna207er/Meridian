import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, MapPin, Search } from 'lucide-react';
import { OriginCity } from '../types/trip';

interface CityComboboxProps {
  origins: OriginCity[];
  selectedOriginId: string;
  onSelectOrigin: (id: string) => void;
}

export const CityCombobox: React.FC<CityComboboxProps> = ({
  origins,
  selectedOriginId,
  onSelectOrigin,
}) => {
  const selectedCity = useMemo(
    () => origins.find((c) => c.id === selectedOriginId) ?? origins[0],
    [origins, selectedOriginId]
  );

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return origins;
    return origins.filter(
      (city) =>
        city.name.toLowerCase().includes(q) ||
        city.state.toLowerCase().includes(q) ||
        (city.airportCode && city.airportCode.toLowerCase().includes(q)) ||
        city.region.toLowerCase().includes(q)
    );
  }, [origins, query]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredCities.length, isOpen]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSelect = (city: OriginCity) => {
    onSelectOrigin(city.id);
    setIsOpen(false);
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredCities.length === 0 ? 0 : (prev + 1) % filteredCities.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredCities.length === 0
          ? 0
          : (prev - 1 + filteredCities.length) % filteredCities.length
      );
    } else if (e.key === 'Enter' && isOpen && filteredCities[highlightedIndex]) {
      e.preventDefault();
      handleSelect(filteredCities[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setQuery('');
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor="origin-city-input"
        className="block text-xs font-medium text-[#57534E] mb-1.5"
      >
        Departing From
      </label>

      {!isOpen ? (
        <button
          id="origin-city-input"
          type="button"
          onClick={() => {
            setIsOpen(true);
            setTimeout(() => inputRef.current?.focus(), 10);
          }}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          className="w-full h-11 px-3.5 bg-white border border-[#D6D2C9] hover:border-[#A8A29E] rounded-md flex items-center justify-between gap-2 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
        >
          <span className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-[#1B4332] shrink-0" aria-hidden="true" />
            <span className="text-sm font-medium text-[#1C1917] truncate">
              {selectedCity.name}
            </span>
            <span className="text-xs text-[#78716C] truncate">
              · {selectedCity.state}
            </span>
          </span>
          <ChevronDown className="w-4 h-4 text-[#78716C] shrink-0" aria-hidden="true" />
        </button>
      ) : (
        <div className="relative">
          <Search
            className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="origin-city-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search city, state, or code (e.g. Hyderabad, BLR)..."
            aria-autocomplete="list"
            aria-controls="origin-city-listbox"
            className="w-full h-11 pl-10 pr-3.5 bg-white border border-[#1B4332] rounded-md text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:outline-none"
          />
        </div>
      )}

      {isOpen && (
        <ul
          id="origin-city-listbox"
          role="listbox"
          className="absolute z-40 left-0 right-0 mt-1.5 max-h-72 overflow-y-auto bg-white border border-[#D6D2C9] rounded-md shadow-lg py-1"
        >
          {filteredCities.length === 0 ? (
            <li className="px-3.5 py-3 text-sm text-[#78716C]">
              No matching Indian cities found.
            </li>
          ) : (
            filteredCities.map((city, idx) => {
              const isSelected = city.id === selectedCity.id;
              const isHighlighted = idx === highlightedIndex;
              return (
                <li
                  key={city.id}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(city);
                  }}
                  className={`px-3.5 py-2.5 flex items-center justify-between gap-3 cursor-pointer text-sm transition-colors ${
                    isHighlighted ? 'bg-[#F3F1EC]' : 'bg-white'
                  } ${isSelected ? 'text-[#1B4332] font-semibold' : 'text-[#1C1917]'}`}
                >
                  <div className="min-w-0 truncate">
                    <span>{city.name}</span>
                    <span className="text-xs text-[#78716C] ml-1.5 font-normal">
                      · {city.state}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-[#78716C] shrink-0">
                    {city.tier}
                    {city.airportCode ? ` · ${city.airportCode}` : ''}
                  </span>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
};
