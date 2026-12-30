import ResourceList from '@/features/resources/ResourceList';
import { pageMetadata } from '@/i18n/metadata';

export const generateMetadata = pageMetadata('videos', '/resources/videos');

export default function VideosPage() {
  return <ResourceList type="videos" />;
}
