import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Film,
  Play,
  Search,
  X,
  Youtube,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ACADEMY_CHANNEL,
  ACADEMY_PAGE_SIZE,
  ACADEMY_VIDEOS,
  academyEmbed,
  academyThumbnail,
  filterAcademyVideos,
  paginateAcademyVideos,
  type AcademyVideo,
  type AcademyVideoFilter,
} from "@shared/academyChannelVideos";

const control =
  "min-h-11 min-w-11 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 transition-[background-color,transform] duration-150 active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none";

export function AcademyVideoThumbnail({
  video,
  isSpanish,
}: {
  video: AcademyVideo;
  isSpanish: boolean;
}) {
  const [unavailable, setUnavailable] = useState(false);
  return (
    <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-slate-900">
      {unavailable ? (
        <span
          className="flex flex-col items-center gap-2 px-4 text-center text-sm text-slate-300"
          role="img"
          aria-label={video.title}
        >
          <Film className="h-8 w-8 text-teal-300" aria-hidden="true" />
          {isSpanish ? "Miniatura no disponible" : "Thumbnail unavailable"}
        </span>
      ) : (
        <img
          src={academyThumbnail(video.id)}
          alt={video.title}
          width={480}
          height={360}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setUnavailable(true)}
          className="h-full w-full object-contain"
        />
      )}
    </div>
  );
}

export default function AcademyChannelGallery() {
  const { language } = useLanguage();
  const isSpanish = language === "es";
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<AcademyVideoFilter>("all");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const results = useMemo(
    () => filterAcademyVideos(ACADEMY_VIDEOS, query, filter),
    [query, filter]
  );
  const visible = paginateAcademyVideos(results, page);
  const pages = Math.max(1, Math.ceil(results.length / ACADEMY_PAGE_SIZE));
  const selected = ACADEMY_VIDEOS.find(video => video.id === selectedId);
  const retrievedCount = ACADEMY_VIDEOS.filter(
    video => video.origin === "channel"
  ).length;
  const existingOnlyCount = ACADEMY_VIDEOS.length - retrievedCount;
  const kinds = [
    {
      id: "all",
      label: isSpanish ? "Todos" : "All",
      count: ACADEMY_VIDEOS.length,
    },
    {
      id: "video",
      label: "Videos",
      count: ACADEMY_VIDEOS.filter(video => video.kind === "video").length,
    },
    {
      id: "short",
      label: "Shorts",
      count: ACADEMY_VIDEOS.filter(video => video.kind === "short").length,
    },
  ].filter(kind => kind.count > 0);
  const titleLabel = (video: AcademyVideo) =>
    video.titleSource === "published"
      ? isSpanish
        ? "Título tal como se publicó"
        : "Title as published"
      : isSpanish
        ? "Título del sitio · destacado anterior"
        : "Site title · existing feature";
  const closePlayer = () => {
    setSelectedId(null);
    setLoadedId(null);
  };

  return (
    <section
      aria-labelledby="academy-library-title"
      className="min-w-0 space-y-8"
    >
      <div className="relative overflow-hidden rounded-3xl border border-teal-400/20 bg-gradient-to-br from-teal-950/70 via-slate-900 to-slate-950 p-5 sm:p-8">
        <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="min-w-0">
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-teal-300">
              <Youtube className="h-4 w-4 shrink-0" aria-hidden="true" />
              {isSpanish ? "Archivo de la comunidad" : "The community archive"}
            </p>
            <h2
              id="academy-library-title"
              className="text-3xl font-black leading-tight text-white sm:text-4xl"
            >
              {isSpanish ? "La vida en Universal One" : "Life at Universal One"}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {isSpanish
                ? "Aprendizaje, creatividad y momentos compartidos. Explora esta videoteca guardada del canal oficial y nuestros videos destacados anteriores."
                : "Learning, creativity, and moments together. Explore this saved library from the official channel alongside our existing featured videos."}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <span className="font-bold text-teal-200">
                {ACADEMY_VIDEOS.length}{" "}
                {isSpanish ? "videos en la videoteca" : "items in the library"}
              </span>
              <span className="text-slate-400">
                {isSpanish ? "Actualizada el 7 dic 2026" : "Updated 7 Dec 2026"}
              </span>
            </div>
          </div>
          <a
            href={ACADEMY_CHANNEL.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${control} inline-flex w-full items-center justify-center gap-2 bg-red-600 px-5 py-3 text-center text-sm font-bold text-white hover:bg-red-700 lg:w-auto`}
          >
            <Youtube className="h-5 w-5 shrink-0" aria-hidden="true" />
            {isSpanish
              ? "Canal oficial · últimos videos"
              : "Official channel · latest uploads"}
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
        <div className="mt-6 border-t border-white/10 pt-4 text-xs leading-relaxed text-slate-400">
          <p className="break-words font-semibold text-slate-300">
            {ACADEMY_CHANNEL.title}{" "}
            <span className="font-normal text-slate-400">
              {ACADEMY_CHANNEL.handle}
            </span>
          </p>
          <p className="mt-1">
            {isSpanish
              ? `${retrievedCount} videos recuperados del canal${existingOnlyCount ? ` + ${existingOnlyCount} destacado anterior` : ""}. Esta selección no es una transmisión en vivo ni se actualiza automáticamente. Visita YouTube para ver las publicaciones más recientes.`
              : `${retrievedCount} retrieved channel items${existingOnlyCount ? ` + ${existingOnlyCount} existing feature` : ""}. This saved selection is not a live feed and does not update automatically. Visit YouTube for the latest uploads.`}
          </p>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/50 p-4 sm:p-5">
        <div>
          <label
            htmlFor="academy-video-search"
            className="mb-2 block text-sm font-bold text-white"
          >
            {isSpanish ? "Buscar en la videoteca" : "Search the video library"}
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-3.5 h-5 w-5 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="academy-video-search"
              type="search"
              value={query}
              onChange={event => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder={
                isSpanish ? "Buscar por título…" : "Search by title…"
              }
              aria-describedby="academy-search-note"
              className="min-h-12 w-full min-w-0 rounded-xl border border-white/20 bg-slate-950 py-3 pl-10 pr-4 text-base text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300"
            />
          </div>
          <p
            id="academy-search-note"
            className="mt-2 text-xs leading-relaxed text-slate-400"
          >
            {isSpanish
              ? "Los títulos originales se muestran tal como se publicaron, sin traducción. La búsqueda no distingue acentos ni mayúsculas."
              : "Original source titles are shown as published, without translation. Search ignores accents and capitalization."}
          </p>
        </div>
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label={isSpanish ? "Filtrar por formato" : "Filter by format"}
        >
          {kinds.map(kind => (
            <button
              key={kind.id}
              type="button"
              aria-pressed={filter === kind.id}
              onClick={() => {
                setFilter(kind.id as AcademyVideoFilter);
                setPage(1);
              }}
              className={`${control} inline-flex items-center justify-center gap-2 border px-4 py-2 text-sm font-bold ${filter === kind.id ? "border-teal-300 bg-teal-300 text-slate-950" : "border-white/15 bg-slate-950 text-slate-300 hover:bg-white/10"}`}
            >
              {kind.label}
              <span
                className={
                  filter === kind.id ? "text-teal-950" : "text-slate-400"
                }
              >
                {kind.count}
              </span>
            </button>
          ))}
          {(query || filter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilter("all");
                setPage(1);
              }}
              className={`${control} px-3 py-2 text-sm font-semibold text-teal-300 hover:bg-white/10`}
            >
              {isSpanish ? "Restablecer" : "Reset"}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xl font-bold text-white">
          {isSpanish ? "Explora la videoteca" : "Explore the library"}
        </h3>
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="text-sm text-slate-400"
        >
          {results.length
            ? isSpanish
              ? `Mostrando ${(page - 1) * ACADEMY_PAGE_SIZE + 1}–${Math.min(page * ACADEMY_PAGE_SIZE, results.length)} de ${results.length}`
              : `Showing ${(page - 1) * ACADEMY_PAGE_SIZE + 1}–${Math.min(page * ACADEMY_PAGE_SIZE, results.length)} of ${results.length}`
            : isSpanish
              ? "0 resultados"
              : "0 results"}
        </p>
      </div>

      {visible.length ? (
        <div
          id="academy-video-results"
          className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {visible.map(video => (
            <article
              key={video.id}
              data-video-id={video.id}
              className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-slate-900/60 ${video.featured ? "border-teal-400/30" : "border-white/10"}`}
            >
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`${isSpanish ? "Vista previa de" : "Preview"}: ${video.title}`}
                onClick={event => {
                  opener.current = event.currentTarget;
                  setSelectedId(video.id);
                  setLoadedId(null);
                }}
                className="group relative block min-h-11 w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-300"
              >
                <AcademyVideoThumbnail video={video} isSpanish={isSpanish} />
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-slate-950/85 text-white shadow-lg transition-transform duration-150 group-hover:scale-110 motion-reduce:transform-none">
                    <Play className="h-5 w-5" aria-hidden="true" />
                  </span>
                </span>
                <span className="absolute bottom-2 right-2 rounded-md bg-slate-950/90 px-2 py-1 text-[11px] font-bold text-slate-200">
                  {video.kind === "short" ? "Short" : "Video"}
                </span>
              </button>
              <div className="flex flex-1 flex-col p-4">
                {video.featured && (
                  <p className="mb-2 text-xs font-bold text-teal-300">
                    {isSpanish ? "Destacado anterior" : "Previously featured"}
                  </p>
                )}
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {titleLabel(video)}
                </p>
                <h4 className="break-words text-sm font-bold leading-relaxed text-white [overflow-wrap:anywhere]">
                  {video.title}
                </h4>
                <a
                  href={video.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${isSpanish ? "Ver en YouTube" : "Watch on YouTube"}: ${video.title}`}
                  className={`${control} mt-auto inline-flex items-center gap-2 self-start pt-4 text-xs font-bold text-teal-300 hover:text-teal-200`}
                >
                  {isSpanish ? "Ver en YouTube" : "Watch on YouTube"}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div
          id="academy-video-results"
          className="rounded-2xl border border-dashed border-white/20 p-8 text-center"
        >
          <Search
            className="mx-auto mb-3 h-7 w-7 text-teal-300"
            aria-hidden="true"
          />
          <h4 className="font-bold text-white">
            {isSpanish ? "No encontramos videos" : "No videos found"}
          </h4>
          <p className="mt-2 text-sm text-slate-400">
            {isSpanish
              ? "Prueba otro título o restablece los filtros."
              : "Try a different title or reset the filters."}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("all");
              setPage(1);
            }}
            className={`${control} mt-4 bg-teal-300 px-5 py-2 text-sm font-bold text-slate-950`}
          >
            {isSpanish ? "Mostrar todos" : "Show all"}
          </button>
        </div>
      )}

      {results.length > ACADEMY_PAGE_SIZE && (
        <nav
          aria-label={
            isSpanish ? "Páginas de la videoteca" : "Video library pages"
          }
          className="flex flex-wrap items-center justify-center gap-3 border-t border-white/10 pt-6"
        >
          <button
            type="button"
            disabled={page <= 1}
            aria-controls="academy-video-results"
            onClick={() => setPage(current => current - 1)}
            className={`${control} inline-flex items-center justify-center gap-2 border border-white/20 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {isSpanish ? "Anterior" : "Previous"}
          </button>
          <span className="text-sm text-slate-300">
            {isSpanish
              ? `Página ${page} de ${pages}`
              : `Page ${page} of ${pages}`}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            aria-controls="academy-video-results"
            onClick={() => setPage(current => current + 1)}
            className={`${control} inline-flex items-center justify-center gap-2 border border-white/20 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35`}
          >
            {isSpanish ? "Siguiente" : "Next"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={open => {
          if (!open) closePlayer();
        }}
      >
        {selected && (
          <DialogContent
            showCloseButton={false}
            onCloseAutoFocus={event => {
              event.preventDefault();
              opener.current?.focus();
            }}
            className="max-h-[90dvh] overflow-y-auto border-white/15 bg-slate-950 p-4 text-white sm:max-w-3xl sm:p-6 motion-reduce:animate-none"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="mb-2 text-xs font-semibold text-teal-300">
                  {titleLabel(selected)}
                </p>
                <DialogTitle className="break-words text-base leading-relaxed sm:text-xl [overflow-wrap:anywhere]">
                  {selected.title}
                </DialogTitle>
              </div>
              <DialogClose asChild>
                <button
                  type="button"
                  aria-label={isSpanish ? "Cerrar video" : "Close video"}
                  onClick={closePlayer}
                  className={`${control} inline-flex shrink-0 items-center justify-center border border-white/20 text-slate-200 hover:bg-white/10`}
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </DialogClose>
            </div>
            <DialogDescription className="text-sm leading-relaxed text-slate-400">
              {isSpanish
                ? "El reproductor de YouTube solo se carga al pulsar Reproducir. No se reproduce automáticamente. También puedes verlo directamente en YouTube."
                : "The YouTube player loads only when you choose Play. It does not play automatically. You can also watch directly on YouTube."}
            </DialogDescription>
            {loadedId === selected.id ? (
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                <iframe
                  key={selected.id}
                  src={academyEmbed(selected.id)}
                  title={`${isSpanish ? "Reproductor de video" : "Video player"}: ${selected.title}`}
                  className="h-full w-full"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-xl">
                <AcademyVideoThumbnail
                  key={selected.id}
                  video={selected}
                  isSpanish={isSpanish}
                />
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/45 p-3">
                  <button
                    type="button"
                    onClick={() => setLoadedId(selected.id)}
                    className={`${control} inline-flex items-center justify-center gap-2 bg-teal-300 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-teal-200`}
                  >
                    <Play className="h-5 w-5" aria-hidden="true" />
                    {isSpanish
                      ? "Reproducir · cargar YouTube"
                      : "Play · load YouTube"}
                  </button>
                </div>
              </div>
            )}
            <a
              href={selected.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${control} inline-flex items-center justify-center gap-2 border border-white/20 px-4 py-3 text-sm font-bold text-white hover:bg-white/10`}
            >
              <Youtube className="h-5 w-5 text-red-400" aria-hidden="true" />
              {isSpanish ? "Ver en YouTube" : "Watch on YouTube"}
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <p className="text-xs leading-relaxed text-slate-400">
              {isSpanish
                ? "Si el video no está disponible o no permite reproducción aquí, usa el enlace de YouTube."
                : "If this video is unavailable or cannot be embedded, use the YouTube link."}
            </p>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}
