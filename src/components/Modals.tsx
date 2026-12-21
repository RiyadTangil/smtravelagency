'use client';

import React from 'react';
import {
  PackageDetailContent,
  PackageModalHost,
} from '@/components/booking/PackageDetail/PackageDetailContent';
import { BookingModal } from '@/components/booking/BookingWizard/BookingModal';
import { AuthModal } from '@/components/auth/AuthModal';

export { PackageDetailContent, PackageModalHost, BookingModal, AuthModal };

export function ModalHost() {
  return (
    <>
      <PackageModalHost />
      <BookingModal />
      <AuthModal />
    </>
  );
}
