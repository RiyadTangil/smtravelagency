'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import type { Locale } from '@/lib/site-data';

export interface SearchFilterState {
  destination: string;
  date: string;
  pax: number;
  budget: 'any' | 'low' | 'mid' | 'high';
  hotelCategory: '3' | '4' | '5';
}

export interface BookingModalInit {
  slug?: string;
  packageSlug?: string;
  title?: string;
  unitPrice?: number;
  priceTiers?: any;
  coupleDiscount?: number;
  departureId?: string;
  departureDate?: string;
  pax?: number;
  roomType?: 'triple' | 'twin' | 'single';
  hotelCategory?: '3' | '4' | '5';
}

export interface AgencySettingsView {
  brandName: string;
  companyName: string;
  address: string;
  civilAviationNo: string;
  phone: string;
  phoneClean: string;
  whatsapp: string;
  whatsappDigits: string;
  email: string;
  website: string;
  facebook: string;
  instagram: string;
  youtube: string;
  opensHour: number;
  closesHour: number;
  logoUrl: string;
  logoLightUrl: string;
  heroVideoUrl: string;
  heroPosterUrl: string;
  features: Record<string, boolean>;
  payments: Record<string, any>;
}

interface SiteContextValue {
  locale: Locale;
  messages: Record<string, any>;
  siteContent: Record<string, any>;
  agency: AgencySettingsView;
  filters: SearchFilterState;
  setFilters: React.Dispatch<React.SetStateAction<SearchFilterState>>;
  resetFilters: () => void;
  activePackageSlug: string | null;
  openPackageModal: (slug: string) => void;
  closePackageModal: () => void;
  bookingModalOpen: boolean;
  bookingInit: BookingModalInit | null;
  openBookingModal: (init?: BookingModalInit) => void;
  closeBookingModal: () => void;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  customer: { phone: string; name: string; email?: string } | null;
  setCustomer: React.Dispatch<React.SetStateAction<{ phone: string; name: string; email?: string } | null>>;
  reviews: any[];
  addReview: (rev: any) => void;
  preselectedInquiryPackage: string;
  selectPackageForInquiry: (slug: string) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

const DEFAULT_FILTERS: SearchFilterState = {
  destination: 'all',
  date: '',
  pax: 2,
  budget: 'any',
  hotelCategory: '3',
};

export function SiteProvider({
  locale,
  messages,
  siteContent,
  children,
}: {
  locale: Locale;
  messages: Record<string, any>;
  siteContent: Record<string, any>;
  children: React.ReactNode;
}) {
  const [filters, setFilters] = useState<SearchFilterState>(DEFAULT_FILTERS);
  const [activePackageSlug, setActivePackageSlug] = useState<string | null>(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingInit, setBookingInit] = useState<BookingModalInit | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [customer, setCustomer] = useState<{ phone: string; name: string; email?: string } | null>(null);
  const [reviews, setReviews] = useState<any[]>(siteContent.reviews || []);
  const [preselectedInquiryPackage, setPreselectedInquiryPackage] = useState<string>('');

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      const saved = localStorage.getItem('bgh_customer');
      if (saved) setCustomer(JSON.parse(saved));
    } catch {}
    fetch('/api/v1/customer/auth')
      .then((r) => r.json())
      .then((d) => {
        if (d?.authenticated && d.customer) {
          setCustomer(d.customer);
          try {
            localStorage.setItem('bgh_customer', JSON.stringify(d.customer));
          } catch {}
        }
      })
      .catch(() => {});
  }, [locale]);

  const agency = useMemo<AgencySettingsView>(() => {
    const s = siteContent.settings || {};
    const c = s.contact || {};
    const phone = c.phone || '+880 1743 939300';
    const whatsapp = c.whatsapp || phone;
    return {
      brandName:
        (typeof s.brand === 'string' ? s.brand : s.brand?.[locale]) ||
        s.company?.brand?.[locale] ||
        (locale === 'bn' ? 'ভবঘুরে হলিডেজ' : 'Bhabaghure Holidays'),
      companyName:
        (typeof s.companyName === 'string' ? s.companyName : s.companyName?.[locale]) ||
        s.company?.name?.[locale] ||
        (locale === 'bn' ? 'ভবঘুরে হলিডেজ এভিয়েশন' : 'Bhabaghure Holidays Aviation'),
      address:
        (typeof s.address === 'string' ? s.address : s.address?.[locale]) ||
        'AMENA VILLA, 213/5, Lift-08, Flat-8C, 60 Feet Road, Agargaon, Dhaka 1207',
      civilAviationNo: s.civilAviationNo || '0017318',
      phone,
      phoneClean: phone.replace(/\s+/g, ''),
      whatsapp,
      whatsappDigits: whatsapp.replace(/[^\d]/g, '') || '8801743939300',
      email: c.email || 'bhabaghureinfo@gmail.com',
      website: c.website || 'https://bhabaghure.com.bd',
      facebook: c.facebook || 'https://www.facebook.com/bhabaghureholidays',
      instagram: c.instagram || 'https://www.instagram.com/bhabaghureholidays',
      youtube: c.youtube || 'https://www.youtube.com/@bhabaghureholidays',
      opensHour: s.hours?.opens ?? 11,
      closesHour: s.hours?.closes ?? 19,
      logoUrl: s.logos?.logoUrl || s.logos?.logo || '/brand/logo-wordmark.png',
      logoLightUrl: s.logos?.logoLightUrl || s.logos?.logoLight || '/brand/logo-wordmark-light.png',
      heroVideoUrl:
        s.hero?.videoUrl ||
        'https://api.bhabaghure.com.bd/storage/hero/BYakrzdafQUtzBJ7Ef772s4eqbvNYUmR.webm',
      heroPosterUrl:
        s.hero?.posterUrl ||
        'https://api.bhabaghure.com.bd/storage/hero/gWuOG91BTPhGw7xvfEz2lHBkwknbr1AO.jpg',
      features: {
        blog: true,
        team: true,
        reviews: true,
        gallery: true,
        visas: true,
        creator: true,
        partners: true,
        offers: true,
        tourPhotos: true,
        newsletter: true,
        ...(s.features || {}),
      },
      payments: s.payments || {},
    };
  }, [siteContent.settings, locale]);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);
  const openPackageModal = useCallback((slug: string) => setActivePackageSlug(slug), []);
  const closePackageModal = useCallback(() => setActivePackageSlug(null), []);
  const openBookingModal = useCallback((init?: BookingModalInit) => {
    setActivePackageSlug(null);
    setBookingInit(init || null);
    setBookingModalOpen(true);
  }, []);
  const closeBookingModal = useCallback(() => setBookingModalOpen(false), []);
  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);
  const addReview = useCallback((rev: any) => setReviews((prev) => [rev, ...prev]), []);
  const selectPackageForInquiry = useCallback((slug: string) => {
    setPreselectedInquiryPackage(slug);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <SiteContext.Provider
      value={{
        locale,
        messages,
        siteContent,
        agency,
        filters,
        setFilters,
        resetFilters,
        activePackageSlug,
        openPackageModal,
        closePackageModal,
        bookingModalOpen,
        bookingInit,
        openBookingModal,
        closeBookingModal,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        customer,
        setCustomer,
        reviews,
        addReview,
        preselectedInquiryPackage,
        selectPackageForInquiry,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
