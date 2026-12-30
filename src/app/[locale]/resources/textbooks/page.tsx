import ResourceList from '@/features/resources/ResourceList';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('textbooks', '/resources/textbooks');

export default function TextbooksPage() {
  return <ResourceList type="textbooks" />;
}
