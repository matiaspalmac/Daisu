import VocabularyClient from '@/features/vocabulary/VocabularyClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('vocabulary');

export default function Page() {
  return <ClientMessages use={['VocabularyPage', 'Languages']}><VocabularyClient /></ClientMessages>;
}
