import ResourceList from '@/features/resources/ResourceList';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('links', '/resources/links');

export default function LinksPage() {
  return <ResourceList type="links" />;
}
