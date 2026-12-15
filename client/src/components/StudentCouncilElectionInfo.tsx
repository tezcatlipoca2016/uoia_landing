import { studentCouncilCandidates } from "@/lib/studentCouncilCandidates";

/** Owner-supplied election facts for the dashboard voting area (not live ballot data). */
export const studentCouncilElectionInfo = Object.freeze({
  registeredVoters: 40,
  classes: Object.freeze(["Maya", "Olmeca", "Tolteca", "Azteca", "Comanche"]),
});

export default function StudentCouncilElectionInfo({ isSpanish }: { isSpanish: boolean }) {
  const stats: Array<{ label: string; value: string }> = [
    { label: isSpanish ? "Candidatos" : "Candidates", value: String(studentCouncilCandidates.length) },
    { label: isSpanish ? "Votantes registrados" : "Registered voters", value: String(studentCouncilElectionInfo.registeredVoters) },
    { label: isSpanish ? "Clases que votan" : "Classes voting", value: String(studentCouncilElectionInfo.classes.length) },
  ];

  return (
    <div aria-labelledby="student-council-election-info-title" className="min-w-0 border-t border-indigo-900/15 pt-6 xl:col-span-2">
      <h3 id="student-council-election-info-title" className="text-xl font-bold tracking-tight">
        {isSpanish ? "Información de la elección" : "Election info"}
      </h3>
      <dl className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map(stat => (
          <div key={stat.label} data-election-stat className="min-w-0 rounded-2xl border border-indigo-900/15 bg-white p-4">
            <dt className="text-xs font-bold uppercase tracking-[.08em] text-indigo-800">{stat.label}</dt>
            <dd className="mt-1 text-3xl font-black text-indigo-950">{stat.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 grid min-w-0 gap-3 md:grid-cols-2">
        <div className="min-w-0 rounded-2xl border border-indigo-900/15 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-[.08em] text-indigo-800">{isSpanish ? "Clases participantes" : "Participating classes"}</p>
          <ul className="mt-2 flex min-w-0 list-none flex-wrap gap-2">
            {studentCouncilElectionInfo.classes.map(name => (
              <li key={name} className="rounded-full border border-indigo-900/15 bg-indigo-100/70 px-3 py-1 text-sm font-semibold text-indigo-950">{name}</li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 rounded-2xl border border-indigo-900/15 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-[.08em] text-indigo-800">{isSpanish ? "Quiénes pueden votar" : "Who can vote"}</p>
          <p className="mt-2 text-sm leading-6 text-indigo-950/80">{isSpanish ? "Estudiantes y entrenadores." : "Students and coaches."}</p>
        </div>
      </div>
    </div>
  );
}
