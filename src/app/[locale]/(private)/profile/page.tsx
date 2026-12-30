import ProfileClient from '@/features/profile/ProfileClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('profile');

export default function Page() {
  return <ClientMessages use={['ProfilePage', 'Achievements', 'Languages']}><ProfileClient /></ClientMessages>;
}
