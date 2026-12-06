import type { Express } from "express";
import { PARENT_STORIES, findParentStory, parentStoryUrl } from "../shared/parentStories";

const escape = (value: string) => value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]!));
export const isParentStoryPreviewAgent = (agent: string) => /facebookexternalhit|facebot|whatsapp|twitterbot|linkedinbot|slackbot|discordbot|telegrambot/i.test(agent);

export function parentStoryPreviewHtml(slug?: string): string | undefined {
  const story = slug ? findParentStory(slug) : undefined;
  if (slug && !story) return undefined;
  const title = story ? `${story.title.es} | Universal One` : "Historias de familias | Universal One";
  const description = story?.summary.es ?? "Cuatro entrevistas originales con familias actuales de Universal One sobre el aprendizaje, el inglés y la vida en la academia.";
  const thumbnail = story ?? PARENT_STORIES[0];
  const canonical = parentStoryUrl(slug);
  const image = `https://universaloneacademy.com${thumbnail.poster}`;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${canonical}"><meta property="og:type" content="${story ? "video.other" : "website"}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${canonical}"><meta property="og:site_name" content="Universal One International Academy"><meta property="og:locale" content="es_MX"><meta property="og:image" content="${image}"><meta property="og:image:alt" content="${escape(thumbnail.posterAlt.es)}"><meta property="og:image:width" content="${thumbnail.posterWidth}"><meta property="og:image:height" content="${thumbnail.posterHeight}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${image}"></head><body><main><h1>${escape(title)}</h1><p>${escape(description)}</p><p>Entrevistas originales en español. Experiencias personales, no garantías de resultados.</p><img src="${image}" alt="${escape(thumbnail.posterAlt.es)}" width="${thumbnail.posterWidth}" height="${thumbnail.posterHeight}" style="max-width:100%;height:auto">${story ? `<p lang="es">“${escape(story.quoteEs)}”</p><p>${escape(story.parent)} · ${escape(story.role.es)}</p><a href="https://universaloneacademy.com${story.video}">Ver la entrevista completa</a>` : PARENT_STORIES.map(item => `<p><a href="${parentStoryUrl(item.slug)}">${escape(item.title.es)}</a></p>`).join("")}<p><a href="https://universaloneacademy.com/schedule-visit">Agenda una visita</a></p><p><a href="https://universaloneacademy.com/parent-stories">Todas las historias</a></p></main></body></html>`;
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
