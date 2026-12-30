import LoginClient from '@/features/auth/LoginClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('login');

export default function Page() {
  return <ClientMessages use={['LoginPage']}><LoginClient /></ClientMessages>;
}
