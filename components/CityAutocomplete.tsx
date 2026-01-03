// components/CityAutocomplete.tsx
import { useState, useEffect, useRef } from 'react';

interface Place {
  id: string;
  type: string;
  code: string;
  name: string;
  country_code: string;
  country_name: string;
  city_name?: string;
  main_airport_name?: string;
}

interface CityAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  required?: boolean;
  disabled?: boolean;
}

export default function CityAutocomplete({
  value,
  onChange,
  placeholder,
  label,
  required = false,
  disabled = false
}: CityAutocompleteProps) {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState<Place[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function searchPlaces(searchTerm: string) {
    if (searchTerm.length < 2) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `https://autocomplete.travelpayouts.com/places2?term=${encodeURIComponent(searchTerm)}&locale=en&types[]=airport&types[]=city`
      );
      const data = await response.json();
      setSuggestions(data.slice(0, 8));
      setIsOpen(true);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newValue = e.target.value;
    setQuery(newValue);
    onChange(newValue);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      searchPlaces(newValue);
    }, 300);
  }

  function handleSelectPlace(place: Place) {
    const displayName = place.type === 'airport'
      ? `${place.city_name || place.name} (${place.code})`
      : `${place.name}, ${place.country_name}`;

    setQuery(displayName);
    onChange(displayName);
    setIsOpen(false);
    setSuggestions([]);
  }

  function getPlaceIcon(type: string) {
    if (type === 'airport') {
      return (
        <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3l14 9-14 9V3z" />
        </svg>
      );
    }
    return (
      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    );
  }

  return (
    <div ref={wrapperRef} className="relative">
      <label className="mb-1 block text-xs font-medium text-gray-700">
        {label}
      </label>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => !disabled && suggestions.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-fuchsia-400 focus:outline-none focus:ring-1 focus:ring-fuchsia-400 pr-10 disabled:bg-gray-50 disabled:text-gray-500"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-fuchsia-500" />
          </div>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-50 mt-1 w-full rounded-xl border border-gray-200 bg-white shadow-lg max-h-64 overflow-y-auto">
          {suggestions.map((place, index) => (
            <button
              key={`${place.code}-${index}`}
              type="button"
              onClick={() => handleSelectPlace(place)}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 border-b border-gray-50 last:border-b-0 transition"
            >
              {getPlaceIcon(place.type)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-900 text-sm truncate">
                    {place.type === 'airport' ? place.city_name || place.name : place.name}
                  </span>
                  {place.code && (
                    <span className="text-xs font-medium text-fuchsia-600 bg-fuchsia-50 px-1.5 py-0.5 rounded">
                      {place.code}
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {place.type === 'airport' && place.name !== place.city_name && (
                    <span>{place.name} • </span>
                  )}
                  {place.country_name}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
