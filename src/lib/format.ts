export const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)]);
}

export function formatNumber(n: number, locale: 'bn' | 'en' = 'bn'): string {
  const formatted = new Intl.NumberFormat('en-IN').format(Math.round(n));
  return locale === 'bn' ? toBanglaDigits(formatted) : formatted;
}

export function formatBdt(amount: number, locale: 'bn' | 'en' = 'bn'): string {
  return `৳ ${formatNumber(amount, locale)}`;
}

export function formatAudience(n: number, locale: 'bn' | 'en' = 'bn'): string {
  if (locale === 'bn') {
    if (n >= 1000000) {
      return toBanglaDigits((n / 1000000).toFixed(1).replace(/\.0$/, '')) + 'M+';
    }
    if (n >= 1000) {
      return toBanglaDigits((n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '')) + 'K+';
    }
    return toBanglaDigits(n);
  }
  if (n >= 1000000) {
    const val = (n / 1000000).toFixed(1).replace(/\.0$/, '');
    return val + 'M+';
  }
  if (n >= 1000) {
    const val = (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '');
    return val + 'K+';
  }
  return String(n);
}

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTHS_BN = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

export function formatDate(iso: string, locale: 'bn' | 'en' = 'bn'): string {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d.getTime())) return iso;
  const day = locale === 'bn' ? toBanglaDigits(d.getDate()) : String(d.getDate());
  const month = locale === 'bn' ? MONTHS_BN[d.getMonth()] : MONTHS_EN[d.getMonth()];
  const year = locale === 'bn' ? toBanglaDigits(d.getFullYear()) : String(d.getFullYear());
  return `${day} ${month} ${year}`;
}

export function formatDateRange(departsOn: string, returnsOn?: string | null, locale: 'bn' | 'en' = 'bn'): string {
  if (!departsOn) return '';
  const d1 = new Date(departsOn + 'T00:00:00');
  if (isNaN(d1.getTime())) return departsOn;
  const day1 = locale === 'bn' ? toBanglaDigits(d1.getDate()) : String(d1.getDate());
  const m1 = locale === 'bn' ? MONTHS_BN[d1.getMonth()] : MONTHS_EN[d1.getMonth()];
  const y1 = locale === 'bn' ? toBanglaDigits(d1.getFullYear()) : String(d1.getFullYear());

  if (!returnsOn) {
    return `${day1} ${m1} ${y1}`;
  }
  const d2 = new Date(returnsOn + 'T00:00:00');
  if (isNaN(d2.getTime())) return `${day1} ${m1} ${y1}`;
  const day2 = locale === 'bn' ? toBanglaDigits(d2.getDate()) : String(d2.getDate());
  const m2 = locale === 'bn' ? MONTHS_BN[d2.getMonth()] : MONTHS_EN[d2.getMonth()];
  const y2 = locale === 'bn' ? toBanglaDigits(d2.getFullYear()) : String(d2.getFullYear());

  if (d1.getMonth() === d2.getMonth() && d1.getFullYear() === d2.getFullYear()) {
    return `${day1}–${day2} ${m1} ${y1}`;
  }
  if (d1.getFullYear() === d2.getFullYear()) {
    return `${day1} ${m1} – ${day2} ${m2} ${y1}`;
  }
  return `${day1} ${m1} ${y1} – ${day2} ${m2} ${y2}`;
}

export function formatMonth(yyyyMm: string, locale: 'bn' | 'en' = 'bn'): string {
  if (!yyyyMm) return '';
  const [y, m] = yyyyMm.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return yyyyMm;
  const monthName = locale === 'bn' ? MONTHS_BN[m - 1] : MONTHS_EN[m - 1];
  const yearStr = locale === 'bn' ? toBanglaDigits(y) : String(y);
  return `${monthName} ${yearStr}`;
}

export function initialsOf(name: string): string {
  const parts = String(name || 'T').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'T';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function shownDeparture(departures: any[] = [], pax: number = 1): any | undefined {
  if (!Array.isArray(departures) || departures.length === 0) return undefined;
  const available = departures.filter((d) => (d.seatsLeft ?? 0) >= pax);
  const pool = available.length > 0 ? available : departures.filter((d) => (d.seatsLeft ?? 0) > 0);
  const list = pool.length > 0 ? pool : departures;
  return list.find((d) => d.featured) || list[0];
}

export function getPackageUnitPrice(
  pkg: any,
  pax: number = 2,
  hotelCategory?: string | null,
  departureDate?: string | null
): number {
  if (pkg.groupTour || pkg.groupMode === 'group') {
    if (departureDate && Array.isArray(pkg.departures)) {
      const dep = pkg.departures.find((d: any) => d.departsOn === departureDate);
      if (dep && dep.price) return dep.price;
    }
    const shown = shownDeparture(pkg.departures, pax);
    if (shown && shown.price) return shown.price;
    return pkg.listPrice || pkg.regularPrice || 0;
  }

  const cat = hotelCategory || (pkg.hotelCategories && pkg.hotelCategories[0]) || '3';
  const grid = pkg.priceGrid && pkg.priceGrid[cat];
  if (grid) {
    const slabs = Object.keys(grid)
      .map(Number)
      .filter((n) => !isNaN(n))
      .sort((a, b) => a - b);
    if (slabs.length > 0) {
      let chosenSlab = slabs[0];
      for (const s of slabs) {
        if (pax >= s) chosenSlab = s;
      }
      return grid[String(chosenSlab)] ?? pkg.listPrice;
    }
  }
  return pkg.listPrice || pkg.regularPrice || 0;
}

export function getRoomUnitPrice(
  basePrice: number,
  roomType: 'triple' | 'twin' | 'single',
  roomRates?: { singleSupplementPercent?: number; twinSupplementPercent?: number }
): number {
  const singlePct = roomRates?.singleSupplementPercent ?? 15;
  const twinPct = roomRates?.twinSupplementPercent ?? 0;
  if (roomType === 'single') {
    return Math.round(basePrice * (1 + singlePct / 100));
  }
  if (roomType === 'twin') {
    return Math.round(basePrice * (1 + twinPct / 100));
  }
  return basePrice;
}

export function packageUnitPrice(
  pkg: any,
  pax: number = 1,
  hotelCategory?: string | null
): number {
  const tiers = pkg?.priceTiers;
  if (!tiers) return pkg?.price || pkg?.listPrice || pkg?.regularPrice || 0;
  if (hotelCategory && tiers.byHotelCategory?.[hotelCategory]) {
    const catGrid = tiers.byHotelCategory[hotelCategory];
    return catGrid[pax] ?? catGrid[1] ?? pkg.price ?? 0;
  }
  if (tiers.perPersonByGroupSize) {
    const val = tiers.perPersonByGroupSize[pax];
    if (typeof val === 'number') return val;
  }
  return pkg.price || pkg.listPrice || pkg.regularPrice || 0;
}

export function getPackageLabels(
  pkg: any,
  localeOrMsg: 'bn' | 'en' | Record<string, any> = 'bn',
  messagesOrLocale?: Record<string, any> | 'bn' | 'en',
  departsOn: string | null = null
) {
  const isFirstLocale = localeOrMsg === 'bn' || localeOrMsg === 'en';
  const locale: 'bn' | 'en' = isFirstLocale
    ? (localeOrMsg as 'bn' | 'en')
    : (messagesOrLocale as 'bn' | 'en') || 'bn';
  const rawMsg: Record<string, any> = isFirstLocale
    ? (messagesOrLocale as Record<string, any>) || {}
    : (localeOrMsg as Record<string, any>) || {};
  const pMsg = rawMsg.packages || rawMsg;

  const nights = pkg.nights ?? pkg.durationNights ?? 5;
  const days = pkg.durationDays ?? 6;
  const fmt = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  const duration =
    pMsg.nightsShort && pMsg.daysShort
      ? `${fmt(nights)}${pMsg.nightsShort}/${fmt(days)}${pMsg.daysShort}`
      : `${fmt(nights)}N/${fmt(days)}D`;

  const includesAir = pkg.includesAir !== undefined ? pkg.includesAir : pkg.includesAirfare;
  const air =
    includesAir !== false
      ? pMsg.airIncluded || '✈ Air ticket included'
      : pMsg.landPackage || pMsg.landOnly || 'Land package';

  const groupSize =
    pkg.minGroupSize && pkg.minGroupSize > 1
      ? `${pMsg.minPaxPrefix || 'Min'} ${fmt(pkg.minGroupSize)} ${pMsg.paxUnit || 'travelers'}`
      : pMsg.groupFlexible || 'Solo / couple / group';

  const departure = pkg.nextDeparture
    ? formatDate(pkg.nextDeparture, locale)
    : pMsg.flexibleDates || 'Flexible dates';

  return {
    duration,
    air,
    groupSize,
    departure,
  };
}

const BUTTON_VARIANTS = {
  cta: 'bg-linear-135/srgb from-orange-bright to-orange-deep text-white shadow-glow-orange hover:text-white',
  primary: 'bg-linear-135/srgb from-orange-bright to-orange-deep text-white shadow-glow-orange hover:text-white',
  blue: 'bg-blue text-white hover:bg-blue-deep',
  'outline-blue': 'border-chip border-blue bg-transparent text-blue hover:bg-blue hover:text-white',
  'ghost-light': 'border border-white/25 bg-white/10 text-white hover:bg-white/20',
  success: 'bg-linear-135/srgb from-green to-green-deep text-white hover:text-white',
  outline: 'border border-input bg-white text-muted hover:border-orange hover:text-orange',
  outlineInk: 'border border-input bg-white text-ink hover:border-orange hover:text-orange',
  outlineDark: 'border border-hairline bg-white text-ink hover:border-whatsapp hover:text-green-deep',
};

const BUTTON_SIZES = {
  sm: 'px-3.5 py-2 text-12.5',
  md: 'px-4.5 py-2.5 text-13.5',
  lg: 'px-6 py-3.5 text-15',
  block: 'w-full px-4 py-3.25 text-15',
  none: '',
};

export function buttonClass(
  variant: keyof typeof BUTTON_VARIANTS = 'primary',
  size: keyof typeof BUTTON_SIZES = 'md',
  extra: string = ''
): string {
  return [
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-pill font-sans font-semibold whitespace-nowrap transition duration-200 disabled:cursor-not-allowed disabled:opacity-50',
    BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary,
    BUTTON_SIZES[size] || BUTTON_SIZES.md,
    extra,
  ]
    .filter(Boolean)
    .join(' ');
}
