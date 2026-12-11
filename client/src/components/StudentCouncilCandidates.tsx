import { studentCouncilCandidates } from "@/lib/studentCouncilCandidates";

export default function StudentCouncilCandidates({ isSpanish }: { isSpanish: boolean }) {
  return (
    <div aria-labelledby="student-council-candidates-title" className="min-w-0 border-t border-indigo-900/15 pt-6 xl:col-span-2">
      <h3 id="student-council-candidates-title" className="text-xl font-bold tracking-tight">
        {isSpanish ? "Conoce a los candidatos" : "Meet the candidates"}
      </h3>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-indigo-950/75">
        {isSpanish
          ? "Próximamente añadiremos las fotos y los cargos del consejo. Esta es una presentación de candidaturas, no una boleta de votación."
          : "Photos and council positions will be added soon. This is a candidate preview, not a ballot."}
      </p>
      <ul aria-labelledby="student-council-candidates-title" className="mt-5 grid min-w-0 list-none grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {studentCouncilCandidates.map(candidate => (
          <li key={candidate.id} data-council-candidate={candidate.id} className="min-w-0 overflow-hidden rounded-2xl border border-indigo-900/15 bg-white">
            <div role="img"
              aria-label={isSpanish ? `Imagen provisional para ${candidate.name}; foto pendiente` : `Temporary placeholder for ${candidate.name}; photo pending`}
              data-candidate-photo="placeholder"
              className="flex aspect-[4/3] items-center justify-center border-b border-indigo-900/10 bg-indigo-100/70">
              <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full border border-indigo-900/15 bg-white text-2xl font-bold text-indigo-900 sm:h-20 sm:w-20 sm:text-3xl">
                {candidate.name.charAt(0)}
              </span>
            </div>
            <div className="p-3 sm:p-4">
              <h4 className="break-words text-base font-bold leading-6 text-indigo-950 sm:text-lg">{candidate.name}</h4>
              <p className="mt-1 text-xs leading-5 text-indigo-950/65">{isSpanish ? "Foto próximamente" : "Photo coming soon"}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
