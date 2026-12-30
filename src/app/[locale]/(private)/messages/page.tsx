import MessagesClient from '@/features/dms/MessagesClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('messages');

export default function Page() {
  return <ClientMessages use={['MessagesPage', 'Voice', 'OnlineIndicator']}><MessagesClient /></ClientMessages>;
}
