import ChatClient from '@/features/chat/ChatClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('chat');

export default function Page() {
  return <ClientMessages use={['ChatPage', 'Voice', 'Photo', 'OnlineIndicator', 'Languages', 'Talk', 'Common']}><ChatClient /></ClientMessages>;
}
