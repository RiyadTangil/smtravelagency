'use client';

import React from 'react';
import { PublicPageShell } from '@/components/layout/PublicPageShell';
import {
  HeroSection,
  MarqueeTicker,
  SearchSection,
  OffersSlideshow,
  UpcomingTourBanner,
  ServicesSection,
  PackageExplorer,
  DeparturesSection,
  VisaDeskSection,
  WhyUsSection,
  HowItWorksSection,
  ReviewsSection,
  TourGallerySection,
  FaqSection,
  ReelsGallerySection,
  AboutTeamSection,
  CreatorSection,
  ContactSection,
  PartnersSection,
} from '@/components/home';

export function HomePageView() {
  return (
    <PublicPageShell pathname="/">
      <HeroSection />
      <MarqueeTicker />
      <SearchSection />
      <OffersSlideshow />
      <UpcomingTourBanner />
      <ServicesSection />
      <section id="packages" className="border-y border-hairline-soft bg-paper-alt">
        <PackageExplorer />
      </section>
      <DeparturesSection />
      <VisaDeskSection />
      <WhyUsSection />
      <HowItWorksSection />
      <ReviewsSection />
      <TourGallerySection />
      <FaqSection />
      <ReelsGallerySection />
      <AboutTeamSection />
      <CreatorSection />
      <ContactSection />
      <PartnersSection />
    </PublicPageShell>
  );
}
