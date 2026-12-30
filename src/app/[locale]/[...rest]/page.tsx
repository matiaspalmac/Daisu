import { notFound } from 'next/navigation';
import { pageMetadata } from '@/i18n/metadata';
import NotFound from '../not-found';

export const generateMetadata = pageMetadata('notFound');
export const generateStaticParams = () => [{ rest: ['404'] }];

/** src/proxy.ts sends unknown addresses to /404 with that status. Calling notFound() there would leave the page empty until its JavaScript runs. */
export default async function CatchAllPage({ params }: PageProps<'/[locale]/[...rest]'>) {
  if ((await params).rest.join('/') !== '404') notFound();
  return <NotFound />;
}
