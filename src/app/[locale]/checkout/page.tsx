import { notFound } from 'next/navigation';
import { SHOW_PLANS } from '@/lib/constants/routes';
import { Suspense } from 'react';
import CheckoutClient from '@/features/membership/CheckoutClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('checkout');

export default function Page() {
  if (!SHOW_PLANS) notFound();
  return <ClientMessages use={['CheckoutPage']}><Suspense><CheckoutClient /></Suspense></ClientMessages>;
}
