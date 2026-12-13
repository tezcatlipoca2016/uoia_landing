import { routeMetadata } from '../shared/routeMetadata';
import { PARENT_STORIES } from '../shared/parentStories';
for (const story of PARENT_STORIES) for (const language of ['en','es'] as const) {
  const m = routeMetadata(`/parent-stories/${story.slug}`, language);
  console.log(story.slug.padEnd(38), language, m.title.length, m.description.length, m.keywords.length, m.structuredData.length, m.image ? 'image' : 'NOIMAGE');
}
for (const language of ['en','es'] as const) {
  const m = routeMetadata('/parent-stories', language);
  console.log('parent-stories'.padEnd(38), language, m.title.length, m.description.length, m.keywords.length, m.structuredData.length, m.image ? 'image' : 'NOIMAGE');
}
