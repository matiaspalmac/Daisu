import QuizClient from '@/features/quiz/QuizClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('quiz');

export default function Page() {
  return <ClientMessages use={['QuizPage']}><QuizClient /></ClientMessages>;
}
