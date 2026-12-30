import LeaderboardClient from '@/features/gamification/LeaderboardClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('leaderboard');

export default function Page() {
  return <ClientMessages use={['LeaderboardPage']}><LeaderboardClient /></ClientMessages>;
}
