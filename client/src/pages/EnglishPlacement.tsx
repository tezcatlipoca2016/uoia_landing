import { useMemo, useState } from "react";
import { Link } from "wouter";
import { CheckCircle2, ChevronLeft, ChevronRight, ClipboardCheck, GraduationCap, Languages, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import NavBar from "@/components/NavBar";
import { useLanguage } from "@/contexts/LanguageContext";
import { AgeBand, CEFR_RESULT_COPY, PLACEMENT_TESTS, calculatePlacement } from "@shared/englishPlacement";

const UI = {
  en: {
    eyebrow: "UOIA Language Pathways", title: "Find your English starting point.", subtitle: "An original UOIA placement check for learners in Elementary, Middle School, and High School.", choose: "Choose your learning stage", select: "Start this assessment", question: "Question", of: "of", previous: "Previous", next: "Next", finish: "See my guidance", resultEyebrow: "Your placement guidance", estimated: "Estimated CEFR level", score: "Correct answers", nextStep: "Recommended next step", apply: "Discuss this result with Admissions", retry: "Try another assessment", noteTitle: "Important", note: "This is an informal UOIA placement guide, not an official CEFR or Cambridge certification. A teacher conversation and short speaking sample should confirm final placement.", englishOnly: "Questions are in English. Choose the best answer.", assessment: "English Placement Check", age: "Suggested", levels: "A1–C2 guidance", done: "Assessment complete"
  },
  es: {
    eyebrow: "Rutas de Idiomas UOIA", title: "Encuentra tu punto de partida en inglés.", subtitle: "Una evaluación original de UOIA para estudiantes de Elementary, Middle School y High School.", choose: "Elige tu etapa de aprendizaje", select: "Comenzar esta evaluación", question: "Pregunta", of: "de", previous: "Anterior", next: "Siguiente", finish: "Ver mi orientación", resultEyebrow: "Tu orientación de nivel", estimated: "Nivel CEFR estimado", score: "Respuestas correctas", nextStep: "Siguiente paso recomendado", apply: "Hablar de este resultado con Admisiones", retry: "Probar otra evaluación", noteTitle: "Importante", note: "Esta es una guía informal de colocación de UOIA, no una certificación oficial CEFR ni Cambridge. Una conversación con el docente y una breve muestra oral deben confirmar la colocación final.", englishOnly: "Las preguntas están en inglés. Elige la mejor respuesta.", assessment: "Evaluación de nivel de inglés", age: "Sugerido", levels: "Guía A1–C2", done: "Evaluación completa"
  }
} as const;

export default function EnglishPlacement() {
  const { language } = useLanguage();
  const copy = UI[language];
  const [band, setBand] = useState<AgeBand | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResult, setShowResult] = useState(false);
  const test = band ? PLACEMENT_TESTS[band] : null;
  const question = test?.questions[index];
  const result = useMemo(() => (test && showResult ? calculatePlacement(test, answers) : null), [test, showResult, answers]);

  const reset = () => { setBand(null); setIndex(0); setAnswers({}); setShowResult(false); };

  return (
    <div className="min-h-screen bg-[#f8fbfb] text-slate-900">
      <NavBar />
      <main className="pt-24 pb-20">
        <section className="relative overflow-hidden bg-slate-950 px-4 py-16 sm:py-20">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 10% 20%, rgba(20,184,166,.65), transparent 30%), radial-gradient(circle at 90% 20%, rgba(168,85,247,.45), transparent 28%)" }} />
          <div className="relative mx-auto max-w-5xl text-center text-white">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-400/10 px-4 py-2 text-sm font-bold text-teal-200"><Languages className="h-4 w-4" /> {copy.eyebrow}</div>
            <h1 className="mx-auto max-w-3xl text-4xl font-black leading-tight sm:text-6xl">{copy.title}</h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">{copy.subtitle}</p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
          {!band && (
            <div>
              <div className="mb-7 text-center"><h2 className="text-2xl font-black">{copy.choose}</h2><p className="mt-2 text-slate-600">{copy.englishOnly}</p></div>
              <div className="grid gap-5 md:grid-cols-3">
                {(Object.keys(PLACEMENT_TESTS) as AgeBand[]).map((key) => {
                  const item = PLACEMENT_TESTS[key];
                  return <article key={key} className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-teal-300 hover:shadow-xl">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-500 text-white"><GraduationCap className="h-6 w-6" /></div>
                    <h3 className="mt-5 text-2xl font-black">{item.label}</h3><p className="mt-1 text-sm font-bold text-teal-700">{copy.age}: {item.ageRange.replace("Suggested for ", "")}</p>
                    <p className="mt-4 min-h-20 text-sm leading-relaxed text-slate-600">{item.description}</p>
                    <div className="mt-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500"><ClipboardCheck className="h-4 w-4 text-violet-600" /> 18 {language === "es" ? "preguntas" : "questions"} · {copy.levels}</div>
                    <Button onClick={() => setBand(key)} className="mt-6 w-full bg-slate-900 font-bold hover:bg-teal-700">{copy.select} <ChevronRight className="ml-2 h-4 w-4" /></Button>
                  </article>;
                })}
              </div>
            </div>
          )}

          {test && !showResult && question && (
            <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-9">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs font-black uppercase tracking-widest text-teal-700">{test.label} · {copy.assessment}</div><div className="mt-1 text-sm text-slate-500">{copy.englishOnly}</div></div><div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold">{copy.question} {index + 1} {copy.of} {test.questions.length}</div></div>
              <div className="mb-8 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-300" style={{ width: `${((index + 1) / test.questions.length) * 100}%` }} /></div>
              <h2 className="text-2xl font-black leading-snug sm:text-3xl">{question.prompt}</h2>
              <div className="mt-7 grid gap-3">{question.choices.map((choice, choiceIndex) => <button key={choice} onClick={() => setAnswers((previous) => ({ ...previous, [question.id]: choiceIndex }))} className={`rounded-2xl border p-4 text-left text-base font-semibold transition ${answers[question.id] === choiceIndex ? "border-teal-500 bg-teal-50 text-teal-950 ring-2 ring-teal-100" : "border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/40"}`}><span className="mr-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-600">{String.fromCharCode(65 + choiceIndex)}</span>{choice}</button>)}</div>
              <div className="mt-9 flex items-center justify-between gap-3"><Button variant="outline" onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0}><ChevronLeft className="mr-1 h-4 w-4" /> {copy.previous}</Button>{index < test.questions.length - 1 ? <Button onClick={() => setIndex((value) => value + 1)} disabled={answers[question.id] === undefined} className="bg-slate-900 hover:bg-teal-700">{copy.next} <ChevronRight className="ml-1 h-4 w-4" /></Button> : <Button onClick={() => setShowResult(true)} disabled={answers[question.id] === undefined} className="bg-gradient-to-r from-teal-600 to-emerald-600"><Sparkles className="mr-2 h-4 w-4" />{copy.finish}</Button>}</div>
            </div>
          )}

          {result && test && (
            <div className="mx-auto max-w-3xl rounded-3xl border border-teal-100 bg-white p-6 text-center shadow-xl sm:p-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><CheckCircle2 className="h-9 w-9" /></div>
              <p className="mt-5 text-xs font-black uppercase tracking-[.2em] text-teal-700">{copy.resultEyebrow}</p>
              <h2 className="mt-2 text-5xl font-black text-slate-950">{result.level}</h2><p className="mt-2 text-xl font-bold text-slate-700">{CEFR_RESULT_COPY[result.level].label}</p>
              <div className="mx-auto mt-7 grid max-w-md grid-cols-2 gap-3"><div className="rounded-2xl bg-slate-50 p-4"><div className="text-xs font-bold uppercase tracking-wide text-slate-500">{copy.estimated}</div><div className="mt-1 text-2xl font-black text-teal-700">{result.level}</div></div><div className="rounded-2xl bg-slate-50 p-4"><div className="text-xs font-bold uppercase tracking-wide text-slate-500">{copy.score}</div><div className="mt-1 text-2xl font-black text-slate-900">{result.correct}/{result.total}</div></div></div>
              <div className="mt-6 rounded-2xl border border-violet-100 bg-violet-50 p-5 text-left"><div className="text-sm font-black text-violet-900">{copy.nextStep}</div><p className="mt-2 text-sm leading-relaxed text-violet-900/75">{CEFR_RESULT_COPY[result.level].nextStep}</p></div>
              <div className="mt-5 rounded-xl bg-amber-50 p-4 text-left text-xs leading-relaxed text-amber-900"><strong>{copy.noteTitle}:</strong> {copy.note}</div>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/apply"><Button className="w-full bg-slate-900 font-bold hover:bg-teal-700 sm:w-auto">{copy.apply} <ChevronRight className="ml-2 h-4 w-4" /></Button></Link><Button variant="outline" onClick={reset} className="w-full sm:w-auto"><RotateCcw className="mr-2 h-4 w-4" />{copy.retry}</Button></div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
