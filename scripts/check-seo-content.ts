import { seoPageContent } from '../shared/seoContent';
import { ROUTE_MANIFEST } from '../shared/routePolicy';
for (const route of ROUTE_MANIFEST.filter(r => r.indexable && r.privacy === 'marketing' && !r.path.includes(':'))) {
  for (const lang of ['en','es'] as const) {
    const c = seoPageContent(route.page, lang);
    if (!c) { console.log('MISSING', route.page, lang); continue; }
    const bad=[];
    if(c.title.length<30||c.title.length>60) bad.push(`title ${c.title.length}`);
    if(c.description.length<50||c.description.length>160) bad.push(`desc ${c.description.length}`);
    if(c.keywords.length<3||c.keywords.length>8) bad.push(`kw ${c.keywords.length}`);
    for(const s of c.sections) if(s.heading.length>80) bad.push(`H2 ${s.heading.length}`);
    console.log(route.page.padEnd(22), lang, c.title.length, c.description.length, c.keywords.length, c.sections.length, bad.length?`BAD ${bad.join(', ')}`:'OK');
  }
}
