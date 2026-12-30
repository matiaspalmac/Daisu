import RegisterClient from '@/features/auth/RegisterClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('register');

export default function Page() {
  return <ClientMessages use={['RegisterPage']}><RegisterClient /></ClientMessages>;
}
