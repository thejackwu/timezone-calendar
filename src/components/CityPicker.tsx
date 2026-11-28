'use client';

import { useState, useMemo, useRef, useEffect, useId } from 'react';
import { formatInTimeZone } from 'date-fns-tz';
import { searchTimezones, formatUtcOffset } from '@/lib/timezones';

interface CityPickerProps {
  onSelect: (timezoneId: string) => void;
  /** Timezones that shouldn't be offered, e.g. ones already shown. */
  exclude?: string[];
  placeholder?: string;
  autoFocus?: boolean;
  /** Where the suggestion list opens relative to the input. */
  placement?: 'above' | 'below';
  /** Called when Escape is pressed with nothing typed. */
  onEscape?: () => void;
}

export default function CityPicker({
  onSelect,
  exclude = [],
  placeholder = 'Search city or country...',
  autoFocus = false,
  placement = 'below',
  onEscape,
}: CityPickerProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const excludeKey = exclude.join(',');
  const results = useMemo(
    () => searchTimezones(query, excludeKey ? excludeKey.split(',') : []),
    [query, excludeKey]
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keep the highlighted option visible while using the arrow keys
  useEffect(() => {
    const el = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const select = (id: string) => {
    onSelect(id);
    setQuery('');
    setActiveIndex(0);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const match = results[activeIndex];
      if (match) select(match.id);
    } else if (e.key === 'Escape' && onEscape) {
      e.stopPropagation();
      if (query) setQuery('');
      else onEscape();
    }
  };

  const now = new Date();

  return (
    <div className="relative" ref={containerRef}>
      <input
        type="text"
        placeholder={placeholder}
        value={query}
        autoFocus={autoFocus}
        onChange={(e) => {
          setQuery(e.target.value);
          setActiveIndex(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
      />
      {open && (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          className={`absolute left-0 right-0 z-30 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto overscroll-contain ${
            placement === 'above' ? 'bottom-full mb-1' : 'top-full mt-1'
          }`}
        >
          {results.length === 0 ? (
            <div className="px-4 py-3 text-sm text-gray-500">No matching city or timezone</div>
          ) : (
            results.map((tz, i) => (
              <button
                key={tz.id}
                type="button"
                role="option"
                aria-selected={i === activeIndex}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => select(tz.id)}
                className={`w-full px-4 py-3 sm:py-2 text-left flex items-center justify-between gap-3 ${
                  i === activeIndex ? 'bg-blue-50' : 'hover:bg-gray-50'
                }`}
              >
                <span className="min-w-0 truncate">
                  <span className="font-medium text-gray-900">{tz.city}</span>
                  {tz.country && <span className="text-gray-500">, {tz.country}</span>}
                  {tz.matchedAlias && (
                    <span className="block text-xs text-gray-400">{tz.matchedAlias} uses this time</span>
                  )}
                </span>
                <span className="text-right flex-shrink-0">
                  <span className="block text-sm text-gray-700">{formatInTimeZone(now, tz.id, 'h:mm a')}</span>
                  <span className="block text-xs text-gray-400">{formatUtcOffset(tz.id, now)}</span>
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
