import { getPackageUnitPrice } from './format';
import type { SearchFilterState } from '@/context/SiteContext';

export const BUDGET_LIMITS = { lowMax: 15000, midMax: 30000 };

export function destinationKeyOf(item: any): string {
  return String(item?.slug || item?.key || item?.destinationSlug || item?.destination || '').toLowerCase();
}

export function filterPackages(packages: any[], filters: SearchFilterState): any[] {
  return (packages || []).filter((pkg: any) => {
    const pkgDest = String(pkg.destinationSlug || pkg.destination || '').toLowerCase();
    if (filters.destination !== 'all' && pkgDest !== filters.destination.toLowerCase()) {
      return false;
    }

    if (filters.date && pkg.groupTour && Array.isArray(pkg.departures) && pkg.departures.length > 0) {
      const monthPrefix = filters.date.slice(0, 7);
      const hasMatchingDate = pkg.departures.some((d: any) =>
        String(d.departsOn || '').startsWith(monthPrefix)
      );
      if (!hasMatchingDate) return false;
    }

    const price = getPackageUnitPrice(pkg, filters.pax, filters.hotelCategory);
    if (filters.budget === 'low' && price > BUDGET_LIMITS.lowMax) return false;
    if (
      filters.budget === 'mid' &&
      (price <= BUDGET_LIMITS.lowMax || price > BUDGET_LIMITS.midMax)
    ) {
      return false;
    }
    if (filters.budget === 'high' && price <= BUDGET_LIMITS.midMax) return false;

    return true;
  });
}
