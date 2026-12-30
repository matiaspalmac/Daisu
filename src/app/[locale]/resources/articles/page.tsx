import ResourceList from '@/features/resources/ResourceList';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('articles', '/resources/articles');

export default function ArticlesPage() {
  return <ResourceList type="articles" />;
}
