import { notFound } from 'next/navigation';

// Unknown paths only reach the localized not-found page through a matching route
export default function CatchAllPage() {
  notFound();
}
