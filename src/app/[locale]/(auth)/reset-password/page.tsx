import { Suspense } from 'react';
import ResetPasswordClient from '@/features/auth/ResetPasswordClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('resetPassword');

export default function Page() {
  return <ClientMessages use={['ResetPasswordPage']}><Suspense><ResetPasswordClient /></Suspense></ClientMessages>;
}
