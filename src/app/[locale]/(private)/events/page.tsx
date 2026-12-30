import EventsClient from '@/features/events/EventsClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('events');

export default function Page() {
  return <ClientMessages use={['EventsPage', 'Languages']}><EventsClient /></ClientMessages>;
}
