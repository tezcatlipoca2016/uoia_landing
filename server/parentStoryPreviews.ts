import type { Express } from "express";
import { PARENT_STORIES, findParentStory, parentStoryUrl } from "../shared/parentStories";
import { routeHeadHtml, routeMetadata } from "../shared/routeMetadata";

const escape = (value: string) => value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]!));
export const isParentStoryPreviewAgent = (agent: string) => /facebookexternalhit|facebot|whatsapp|twitterbot|linkedinbot|slackbot|discordbot|telegrambot/i.test(agent);

export function parentStoryPreviewHtml(slug?: string): string | undefined {
  const story = slug ? findParentStory(slug) : undefined;
  if (slug && !story) return undefined;
  const path = story ? `/parent-stories/${story.slug}` : "/parent-stories";
  const metadata = routeMetadata(path, "es");
  const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${routeHeadHtml(metadata)}`;
  const image = metadata.image ?? "";
  const storyLinks = PARENT_STORIES.filter(item => item.slug !== story?.slug)
    .map(item => `<li><a href="${parentStoryUrl(item.slug)}">${escape(item.title.es)}</a></li>`)
    .join("");
  const body = story
    ? `<main><nav aria-label="Ruta de navegación"><a href="https://universaloneacademy.com/">Inicio</a> · <a href="https://universaloneacademy.com/parent-stories">Historias de familias</a></nav><article lang="es"><h1>${escape(metadata.heading)}</h1><p>${escape(metadata.description)}</p><img src="${escape(image)}" alt="${escape(story.posterAlt.es)}" width="${story.posterWidth}" height="${story.posterHeight}" style="max-width:100%;height:auto"><section><h2>Una conversación sobre ${escape(story.topic.es.toLowerCase())}</h2><p>${escape(story.parent)} · ${escape(story.role.es)}. Entrevista original en español. Experiencias personales, no garantías de resultados.</p><blockquote><p lang="es">“${escape(story.quoteEs)}”</p></blockquote><p><a href="https://universaloneacademy.com${story.video}">Ver la entrevista completa (${escape(story.durationLabel)})</a></p></section><section><h2>Temas de la conversación</h2><ul>${story.chapters.map(chapter => `<li><a href="https://universaloneacademy.com${story.video}#t=${chapter.start}">${escape(chapter.label.es)}</a> · ${escape(chapter.time)}</li>`).join("")}</ul></section><section><h2>Otras historias de familias</h2><ul>${storyLinks}</ul><p><a href="https://universaloneacademy.com/schedule-visit">Agenda una visita</a> · <a href="https://universaloneacademy.com/apply">Conoce Admisiones</a></p></section></article></main>`
    : `<main><nav aria-label="Ruta de navegación"><a href="https://universaloneacademy.com/">Inicio</a> · Historias de familias</nav><article lang="es"><h1>${escape(metadata.heading)}</h1><p>${escape(metadata.description)}</p><p>Entrevistas originales en español con familias actuales de Universal One. Experiencias personales, no garantías de resultados.</p>${PARENT_STORIES.map(item => `<section><h2><a href="${parentStoryUrl(item.slug)}">${escape(item.title.es)}</a></h2><p>${escape(item.summary.es)}</p><p>${escape(item.parent)} · ${escape(item.role.es)} · ${escape(item.durationLabel)}</p><img src="https://universaloneacademy.com${escape(item.poster)}" alt="${escape(item.posterAlt.es)}" width="${item.posterWidth}" height="${item.posterHeight}" loading="lazy" decoding="async" style="max-width:100%;height:auto"><p><a href="${parentStoryUrl(item.slug)}">Ver la historia</a></p></section>`).join("")}<p><a href="https://universaloneacademy.com/schedule-visit">Agenda una visita</a> · <a href="https://universaloneacademy.com/apply">Conoce Admisiones</a></p></article></main>`;
  return `<!doctype html><html lang="es"><head>${head}</head><body>${body}</body></html>`;
}

export function registerParentStoryPreviews(app: Express) {
  app.get(/^\/parent-stories(?:\/([a-z0-9-]+))?\/?$/, (req, res, next) => {
    if (!isParentStoryPreviewAgent(req.get("user-agent") ?? "")) return next();
    const html = parentStoryPreviewHtml(req.params[0]);
    if (!html) return next();
    // Do not mix cached crawler previews with the normal interactive React page.
    res.set("Cache-Control", "no-store").vary("User-Agent").type("html").send(html);
  });
}
