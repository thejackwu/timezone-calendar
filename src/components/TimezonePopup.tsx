'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';
import CityPicker from './CityPicker';
import { canonicalTimezone, cityFromId, formatUtcOffset, getTimezoneInfo } from '@/lib/timezones';

interface TimezonePopupProps {
  startTime: Date;
  endTime: Date;
  userTimezone: string;
  /** The city compared on the calendar; always listed first. */
  compareTimezone?: string | null;
  onClose: () => void;
}

export default function TimezonePopup({
  startTime,
  endTime,
  userTimezone,
  compareTimezone,
  onClose,
}: TimezonePopupProps) {
  const [selectedTimezones, setSelectedTimezones] = useState<string[]>([]);

  const STORAGE_KEY = 'timezone-calendar-selected-timezones';
  const DEFAULT_TIMEZONES = ['America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Tokyo'];

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSelectedTimezones(parsed);
          return;
        }
      } catch {
        // Invalid JSON, use defaults
      }
    }
    setSelectedTimezones(DEFAULT_TIMEZONES);
  }, []);

  // Save to localStorage when selection changes
  useEffect(() => {
    if (selectedTimezones.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedTimezones));
    }
  }, [selectedTimezones]);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const shownTimezones = compareTimezone
    ? [compareTimezone, ...selectedTimezones.filter((id) => canonicalTimezone(id) !== canonicalTimezone(compareTimezone))]
    : selectedTimezones;

  const addTimezone = (tzId: string) => {
    setSelectedTimezones([...selectedTimezones, tzId]);
  };

  const removeTimezone = (tzId: string) => {
    setSelectedTimezones(selectedTimezones.filter((id) => id !== tzId));
  };

  const formatTimeRange = (timezone: string) => {
    const start = formatInTimeZone(startTime, timezone, 'h:mm a');
    const end = formatInTimeZone(endTime, timezone, 'h:mm a');
    const date = formatInTimeZone(startTime, timezone, 'EEE, MMM d');
    const offset = formatUtcOffset(timezone, startTime);
    return { start, end, date, offset };
  };

  const getDayDifference = (timezone: string): string => {
    const userDay = format(startTime, 'yyyy-MM-dd');
    const tzDay = formatInTimeZone(startTime, timezone, 'yyyy-MM-dd');

    if (tzDay > userDay) return '+1 day';
    if (tzDay < userDay) return '-1 day';
    return '';
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-blue-600 text-white flex items-center justify-between">
          <div>
            <div className="text-sm text-blue-100">
              {cityFromId(userTimezone)} · {format(startTime, 'EEE, MMM d')}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">
              {format(startTime, 'h:mm a')} – {format(endTime, 'h:mm a')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-blue-500 rounded-full transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Timezone List */}
        <div className="overflow-y-auto max-h-[40vh] overscroll-contain">
          {shownTimezones.map((tzId) => {
            const tzData = getTimezoneInfo(tzId);
            const isCompare = tzId === compareTimezone;
            const { start, end, date, offset } = formatTimeRange(tzId);
            const dayDiff = getDayDifference(tzId);

            return (
              <div
                key={tzId}
                className="px-4 sm:px-6 py-3 border-b border-gray-100 hover:bg-gray-50 flex items-center justify-between group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 truncate">
                      {tzData.city}
                      {tzData.country && <span className="text-gray-500 font-normal">, {tzData.country}</span>}
                    </span>
                    {isCompare && (
                      <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full whitespace-nowrap">
                        Comparing
                      </span>
                    )}
                    {dayDiff && (
                      <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full whitespace-nowrap">
                        {dayDiff}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-500">{date}</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">
                      {start} - {end}
                    </div>
                    <div className="text-xs text-gray-400">{offset}</div>
                  </div>
                  <button
                    onClick={() => removeTimezone(tzId)}
                    aria-label={`Remove ${tzData.city}`}
                    disabled={isCompare}
                    className={`p-2 sm:p-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-gray-200 active:bg-gray-300 rounded transition-all ${isCompare ? 'invisible' : ''}`}
                  >
                    <svg className="w-5 h-5 sm:w-4 sm:h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Timezone */}
        <div className="px-4 sm:px-6 py-4 border-t border-gray-200 relative">
          <CityPicker
            placement="above"
            placeholder="Add a city..."
            exclude={[userTimezone, ...shownTimezones]}
            onSelect={addTimezone}
          />
        </div>
      </div>
    </div>
  );
}
