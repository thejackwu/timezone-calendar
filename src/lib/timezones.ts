import { formatInTimeZone, getTimezoneOffset } from 'date-fns-tz';

export interface TimezoneOption {
  id: string;
  city: string;
  country: string;
  /** Abbreviations and other cities that share this timezone, used for search. */
  aliases?: string[];
}

// Hand-picked cities with friendly names. Every other IANA timezone the
// browser knows about is added after these, so any city can be found.
const CURATED_TIMEZONES: TimezoneOption[] = [
  // Americas
  { id: 'America/New_York', city: 'New York', country: 'USA', aliases: ['EST', 'EDT', 'Eastern', 'Boston', 'Washington', 'Miami', 'Atlanta', 'Philadelphia'] },
  { id: 'America/Chicago', city: 'Chicago', country: 'USA', aliases: ['CST', 'CDT', 'Central', 'Dallas', 'Houston', 'Austin'] },
  { id: 'America/Denver', city: 'Denver', country: 'USA', aliases: ['MST', 'MDT', 'Mountain', 'Salt Lake City'] },
  { id: 'America/Phoenix', city: 'Phoenix', country: 'USA', aliases: ['Arizona'] },
  { id: 'America/Los_Angeles', city: 'Los Angeles', country: 'USA', aliases: ['PST', 'PDT', 'Pacific', 'San Francisco', 'Seattle', 'San Diego', 'Portland'] },
  { id: 'America/Anchorage', city: 'Anchorage', country: 'USA', aliases: ['Alaska'] },
  { id: 'Pacific/Honolulu', city: 'Honolulu', country: 'USA', aliases: ['Hawaii', 'HST'] },
  { id: 'America/Toronto', city: 'Toronto', country: 'Canada', aliases: ['Montreal', 'Ottawa'] },
  { id: 'America/Vancouver', city: 'Vancouver', country: 'Canada' },
  { id: 'America/Halifax', city: 'Halifax', country: 'Canada', aliases: ['Atlantic'] },
  { id: 'America/Mexico_City', city: 'Mexico City', country: 'Mexico' },
  { id: 'America/Bogota', city: 'Bogotá', country: 'Colombia' },
  { id: 'America/Lima', city: 'Lima', country: 'Peru' },
  { id: 'America/Santiago', city: 'Santiago', country: 'Chile' },
  { id: 'America/Argentina/Buenos_Aires', city: 'Buenos Aires', country: 'Argentina' },
  { id: 'America/Sao_Paulo', city: 'São Paulo', country: 'Brazil', aliases: ['BRT', 'Rio de Janeiro'] },
  // Europe & Africa
  { id: 'Europe/London', city: 'London', country: 'UK', aliases: ['GMT', 'BST', 'England', 'Manchester', 'Edinburgh'] },
  { id: 'Europe/Dublin', city: 'Dublin', country: 'Ireland' },
  { id: 'Europe/Lisbon', city: 'Lisbon', country: 'Portugal' },
  { id: 'Europe/Paris', city: 'Paris', country: 'France', aliases: ['CET', 'CEST'] },
  { id: 'Europe/Berlin', city: 'Berlin', country: 'Germany', aliases: ['CET', 'CEST', 'Munich', 'Frankfurt', 'Hamburg'] },
  { id: 'Europe/Amsterdam', city: 'Amsterdam', country: 'Netherlands' },
  { id: 'Europe/Brussels', city: 'Brussels', country: 'Belgium' },
  { id: 'Europe/Zurich', city: 'Zurich', country: 'Switzerland', aliases: ['Geneva'] },
  { id: 'Europe/Madrid', city: 'Madrid', country: 'Spain', aliases: ['Barcelona'] },
  { id: 'Europe/Rome', city: 'Rome', country: 'Italy', aliases: ['Milan'] },
  { id: 'Europe/Vienna', city: 'Vienna', country: 'Austria' },
  { id: 'Europe/Prague', city: 'Prague', country: 'Czechia' },
  { id: 'Europe/Warsaw', city: 'Warsaw', country: 'Poland' },
  { id: 'Europe/Stockholm', city: 'Stockholm', country: 'Sweden' },
  { id: 'Europe/Copenhagen', city: 'Copenhagen', country: 'Denmark' },
  { id: 'Europe/Oslo', city: 'Oslo', country: 'Norway' },
  { id: 'Europe/Helsinki', city: 'Helsinki', country: 'Finland' },
  { id: 'Europe/Athens', city: 'Athens', country: 'Greece' },
  { id: 'Europe/Kyiv', city: 'Kyiv', country: 'Ukraine', aliases: ['Kiev'] },
  { id: 'Europe/Istanbul', city: 'Istanbul', country: 'Turkey', aliases: ['Ankara'] },
  { id: 'Europe/Moscow', city: 'Moscow', country: 'Russia', aliases: ['MSK'] },
  { id: 'Africa/Cairo', city: 'Cairo', country: 'Egypt' },
  { id: 'Africa/Lagos', city: 'Lagos', country: 'Nigeria' },
  { id: 'Africa/Nairobi', city: 'Nairobi', country: 'Kenya' },
  { id: 'Africa/Johannesburg', city: 'Johannesburg', country: 'South Africa', aliases: ['Cape Town'] },
  // Asia
  { id: 'Asia/Jerusalem', city: 'Tel Aviv', country: 'Israel', aliases: ['Jerusalem'] },
  { id: 'Asia/Riyadh', city: 'Riyadh', country: 'Saudi Arabia', aliases: ['Jeddah'] },
  { id: 'Asia/Dubai', city: 'Dubai', country: 'UAE', aliases: ['GST', 'Abu Dhabi'] },
  { id: 'Asia/Karachi', city: 'Karachi', country: 'Pakistan', aliases: ['Lahore', 'Islamabad'] },
  { id: 'Asia/Kolkata', city: 'Mumbai', country: 'India', aliases: ['IST', 'Delhi', 'New Delhi', 'Bangalore', 'Bengaluru', 'Kolkata', 'Chennai', 'Hyderabad'] },
  { id: 'Asia/Kathmandu', city: 'Kathmandu', country: 'Nepal' },
  { id: 'Asia/Dhaka', city: 'Dhaka', country: 'Bangladesh' },
  { id: 'Asia/Bangkok', city: 'Bangkok', country: 'Thailand', aliases: ['ICT'] },
  { id: 'Asia/Ho_Chi_Minh', city: 'Ho Chi Minh City', country: 'Vietnam', aliases: ['Saigon', 'Hanoi'] },
  { id: 'Asia/Jakarta', city: 'Jakarta', country: 'Indonesia', aliases: ['WIB'] },
  { id: 'Asia/Kuala_Lumpur', city: 'Kuala Lumpur', country: 'Malaysia' },
  { id: 'Asia/Singapore', city: 'Singapore', country: 'Singapore', aliases: ['SGT'] },
  { id: 'Asia/Manila', city: 'Manila', country: 'Philippines', aliases: ['PHT'] },
  { id: 'Asia/Hong_Kong', city: 'Hong Kong', country: 'Hong Kong', aliases: ['HKT'] },
  { id: 'Asia/Shanghai', city: 'Shanghai', country: 'China', aliases: ['Beijing', 'Shenzhen', 'Guangzhou'] },
  { id: 'Asia/Taipei', city: 'Taipei', country: 'Taiwan', aliases: ['Taichung', 'Tainan', 'Kaohsiung', 'Hsinchu'] },
  { id: 'Asia/Seoul', city: 'Seoul', country: 'South Korea', aliases: ['KST', 'Busan', 'Korea'] },
  { id: 'Asia/Tokyo', city: 'Tokyo', country: 'Japan', aliases: ['JST', 'Osaka', 'Kyoto'] },
  // Oceania
  { id: 'Australia/Perth', city: 'Perth', country: 'Australia' },
  { id: 'Australia/Adelaide', city: 'Adelaide', country: 'Australia' },
  { id: 'Australia/Brisbane', city: 'Brisbane', country: 'Australia' },
  { id: 'Australia/Sydney', city: 'Sydney', country: 'Australia', aliases: ['AEST', 'AEDT', 'Canberra'] },
  { id: 'Australia/Melbourne', city: 'Melbourne', country: 'Australia' },
  { id: 'Pacific/Auckland', city: 'Auckland', country: 'New Zealand', aliases: ['NZST', 'NZDT', 'Wellington'] },
  { id: 'UTC', city: 'UTC', country: 'Coordinated Universal Time', aliases: ['GMT', 'Zulu'] },
];

// Older IANA names some browsers still report, mapped to the names above.
const LEGACY_IDS: Record<string, string> = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Rangoon': 'Asia/Yangon',
  'Europe/Kiev': 'Europe/Kyiv',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'Atlantic/Faeroe': 'Atlantic/Faroe',
  'Etc/UTC': 'UTC',
};

export function canonicalTimezone(id: string): string {
  return LEGACY_IDS[id] ?? id;
}

/** City name from an IANA id, e.g. "America/Argentina/Buenos_Aires" -> "Buenos Aires". */
export function cityFromId(id: string): string {
  return (id.split('/').pop() ?? id).replace(/_/g, ' ');
}

function regionFromId(id: string): string {
  const parts = id.split('/');
  if (parts.length > 2) return parts[parts.length - 2].replace(/_/g, ' ');
  return parts.length > 1 ? parts[0] : '';
}

let allTimezones: TimezoneOption[] | null = null;

export function getAllTimezones(): TimezoneOption[] {
  if (allTimezones) return allTimezones;

  const seen = new Set(CURATED_TIMEZONES.map((tz) => tz.id));
  const extra: TimezoneOption[] = [];
  const supported =
    typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : [];

  for (const rawId of supported) {
    const id = canonicalTimezone(rawId);
    if (seen.has(id) || !id.includes('/') || id.startsWith('Etc/')) continue;
    seen.add(id);
    extra.push({ id, city: cityFromId(id), country: regionFromId(id) });
  }

  extra.sort((a, b) => a.city.localeCompare(b.city));
  allTimezones = [...CURATED_TIMEZONES, ...extra];
  return allTimezones;
}

export function getTimezoneInfo(id: string): TimezoneOption {
  const canonical = canonicalTimezone(id);
  return (
    getAllTimezones().find((tz) => tz.id === canonical) ?? {
      id: canonical,
      city: cityFromId(canonical),
      country: regionFromId(canonical),
    }
  );
}

function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export interface TimezoneMatch extends TimezoneOption {
  /** The alias that matched the query, when it wasn't the city or country. */
  matchedAlias?: string;
}

/**
 * Find timezones by city, country, alias or IANA id. With an empty query this
 * returns the curated list so the dropdown has useful suggestions.
 */
export function searchTimezones(query: string, exclude: string[] = [], limit = 50): TimezoneMatch[] {
  const excluded = new Set(exclude.map(canonicalTimezone));
  const q = normalize(query.trim());

  if (!q) {
    return CURATED_TIMEZONES.filter((tz) => !excluded.has(tz.id)).slice(0, limit);
  }

  const scored: { tz: TimezoneMatch; score: number }[] = [];
  for (const tz of getAllTimezones()) {
    if (excluded.has(tz.id)) continue;

    const city = normalize(tz.city);
    const country = normalize(tz.country);
    let score = -1;
    let matchedAlias: string | undefined;

    if (city === q) score = 0;
    else if (city.startsWith(q)) score = 1;
    else if (country.startsWith(q)) score = 2;
    else {
      const alias = tz.aliases?.find((a) => normalize(a).startsWith(q));
      if (alias) {
        score = 3;
        matchedAlias = alias;
      } else if (city.includes(q) || country.includes(q)) score = 4;
      else if (normalize(tz.id).includes(q.replace(/ /g, '_'))) score = 5;
    }

    if (score >= 0) scored.push({ tz: { ...tz, matchedAlias }, score });
  }

  return scored
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((s) => s.tz);
}

/** "UTC+8", "UTC-3:30", "UTC" */
export function formatUtcOffset(id: string, at: Date = new Date()): string {
  const offset = formatInTimeZone(at, id, 'xxx'); // e.g. +08:00
  if (offset === '+00:00') return 'UTC';
  const [hours, minutes] = offset.slice(1).split(':');
  return `UTC${offset[0]}${Number(hours)}${minutes === '00' ? '' : `:${minutes}`}`;
}

/** How far `id` is ahead of (+) or behind (-) `relativeTo`, e.g. "+8h", "-5:30h", "same time". */
export function formatOffsetDifference(id: string, relativeTo: string, at: Date = new Date()): string {
  const diffMinutes = (getTimezoneOffset(id, at) - getTimezoneOffset(relativeTo, at)) / 60000;
  if (diffMinutes === 0) return 'same time';
  const sign = diffMinutes > 0 ? '+' : '−';
  const abs = Math.abs(diffMinutes);
  const hours = Math.floor(abs / 60);
  const minutes = abs % 60;
  return `${sign}${hours}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}h`;
}

export interface DayBoundary {
  /** Minutes after your midnight when the other city's date changes. */
  atMinutes: number;
  /** The part of your day when the other city is on a different date. */
  otherFrom: number;
  otherTo: number;
  /** Whether that part is the other city's previous (-1) or next (+1) day. */
  otherRelation: -1 | 1;
  /** The other city's date before and after the change, e.g. "Mon 23" and "Tue 24". */
  dateBefore: string;
  dateAfter: string;
}

/**
 * Where, within one of your days, another city's date changes. Returns null
 * when both cities are on the same date all day (same offset).
 */
export function getDayBoundary(day: Date, userTimezone: string, otherTimezone: string): DayBoundary | null {
  const start = new Date(day);
  start.setHours(0, 0, 0, 0);
  const noon = new Date(start);
  noon.setHours(12);

  const diffMinutes = Math.round(
    (getTimezoneOffset(otherTimezone, noon) - getTimezoneOffset(userTimezone, noon)) / 60000
  );
  const atMinutes = (((-diffMinutes) % 1440) + 1440) % 1440;
  if (diffMinutes === 0 || atMinutes === 0) return null;

  const dateAt = (minutes: number) =>
    formatInTimeZone(new Date(start.getTime() + minutes * 60000), otherTimezone, 'EEE d');

  const behind = diffMinutes < 0;
  return {
    atMinutes,
    otherFrom: behind ? 0 : atMinutes,
    otherTo: behind ? atMinutes : 1440,
    otherRelation: behind ? -1 : 1,
    dateBefore: dateAt(0),
    dateAfter: dateAt(atMinutes),
  };
}
