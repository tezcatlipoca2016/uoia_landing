import { useState } from "react";
import { studentCouncilCandidates, type StudentCouncilCandidate } from "@/lib/studentCouncilCandidates";

function CandidateCard({ candidate, isSpanish }: { candidate: StudentCouncilCandidate; isSpanish: boolean }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const photo = candidate.photo;
  const showPhoto = photo && !photoFailed;
  const placeholderLabel = photoFailed
    ? (isSpanish ? `Foto no disponible de ${candidate.name}` : `Photo unavailable for ${candidate.name}`)
    : (isSpanish ? `Imagen provisional para ${candidate.name}; foto pendiente` : `Temporary placeholder for ${candidate.name}; photo pending`);

  return (
    <li data-council-candidate={candidate.id} className="min-w-0 overflow-hidden rounded-2xl border border-indigo-900/15 bg-white">
      <div
        role={showPhoto ? undefined : "img"}
        aria-label={showPhoto ? undefined : placeholderLabel}
        data-candidate-photo={showPhoto ? "portrait" : photoFailed ? "unavailable" : "placeholder"}
        className="flex aspect-[3/4] items-center justify-center overflow-hidden border-b border-indigo-900/10 bg-indigo-100/70"
      >
        {showPhoto ? (
          <img
            src={photo.src}
            alt={isSpanish ? photo.altEs : photo.alt}
            width={photo.width}
            height={photo.height}
            loading="lazy"
            decoding="async"
            className="block h-full w-full object-contain"
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full border border-indigo-900/15 bg-white text-2xl font-bold text-indigo-900 sm:h-20 sm:w-20 sm:text-3xl">
            {candidate.name.charAt(0)}
          </span>
        )}
      </div>
      <div className="p-3 sm:p-4">
        <h4 className="break-words text-base font-bold leading-6 text-indigo-950 sm:text-lg">{candidate.name}</h4>
        {candidate.slogan && (
          <p data-candidate-slogan={candidate.id} className="mt-2 rounded-lg bg-emerald-50 px-2 py-1.5 text-sm font-semibold italic leading-5 text-emerald-900">
            “{isSpanish ? candidate.slogan.es : candidate.slogan.en}”
          </p>
        )}
        <p className="mt-1 text-xs leading-5 text-indigo-950/65">
          {photoFailed
            ? (isSpanish ? "Foto no disponible por el momento" : "Photo temporarily unavailable")
            : photo
              ? (isSpanish ? "Cargo del consejo próximamente" : "Council position coming soon")
              : (isSpanish ? "Foto próximamente" : "Photo coming soon")}
        </p>
      </div>
    </li>
  );
}

export default function StudentCouncilCandidates({ isSpanish }: { isSpanish: boolean }) {
  return (
    <div aria-labelledby="student-council-candidates-title" className="min-w-0 border-t border-indigo-900/15 pt-6 xl:col-span-2">
      <h3 id="student-council-candidates-title" className="text-xl font-bold tracking-tight">
        {isSpanish ? "Conoce a los candidatos" : "Meet the candidates"}
      </h3>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-950/75">
        {isSpanish
          ? "Próximamente añadiremos los cargos del consejo y las fotos restantes. Esta es una presentación de candidaturas, no una boleta de votación."
          : "Council positions and the remaining photos will be added soon. This is a candidate preview, not a ballot."}
      </p>
      <ul aria-labelledby="student-council-candidates-title" className="mt-5 grid min-w-0 list-none grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
        {studentCouncilCandidates.map(candidate => (
          <CandidateCard key={candidate.id} candidate={candidate} isSpanish={isSpanish} />
        ))}
      </ul>
    </div>
  );
}
