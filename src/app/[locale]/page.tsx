import HomeClient from '@/features/home/HomeClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('home', '/');

export default function Page() {
  return <ClientMessages use={['HomePage']}><HomeClient /></ClientMessages>;
}
