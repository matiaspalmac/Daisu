import ForgotPasswordClient from '@/features/auth/ForgotPasswordClient';
import ClientMessages from '@/i18n/client-messages';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('forgotPassword');

export default function Page() {
  return <ClientMessages use={['ForgotPasswordPage']}><ForgotPasswordClient /></ClientMessages>;
}
