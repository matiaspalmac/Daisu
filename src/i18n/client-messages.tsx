import { NextIntlClientProvider, type Messages } from 'next-intl';
import { getMessages } from 'next-intl/server';

/** Sends the browser only the texts that the client components below need. */
export default async function ClientMessages({ use, children }: { use: (keyof Messages)[]; children: React.ReactNode }) {
  const messages = await getMessages();
  return (
    <NextIntlClientProvider messages={Object.fromEntries(use.map(name => [name, messages[name]]))}>
      {children}
    </NextIntlClientProvider>
  );
}
