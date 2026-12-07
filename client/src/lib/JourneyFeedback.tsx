import { useEffect, useRef } from "react";
import { journeyIssueText, type JourneyIssue, type JourneyLanguage } from "./admissionsJourney";

export function JourneyErrors({ issues, language, prefix, onSelect }: { issues: JourneyIssue[]; language: JourneyLanguage; prefix: string; onSelect?: (field: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (issues.length) ref.current?.focus(); }, [issues]);
  if (!issues.length) return null;
  return <div ref={ref} tabIndex={-1} role="alert" aria-labelledby={`${prefix}-errors-title`} className="rounded-xl border-2 border-red-400 bg-red-50 p-4 text-red-950 outline-offset-4 focus:outline-2">
    <h3 id={`${prefix}-errors-title`} className="font-bold">{language === "es" ? "Revisa estos campos antes de continuar" : "Check these fields before continuing"}</h3>
    <ul className="mt-2 list-disc pl-5">{issues.map(issue => <li key={`${issue.field}-${issue.kind}`}><a className="inline-flex min-h-11 items-center underline underline-offset-2" href={`#${prefix}-${issue.field}`} onClick={event => { event.preventDefault(); if (onSelect) onSelect(issue.field); else document.getElementById(`${prefix}-${issue.field}`)?.focus(); }}>{journeyIssueText(issue, language)}</a></li>)}</ul>
  </div>;
}

export function JourneyFieldError({ field, issues, language, prefix }: { field: string; issues: JourneyIssue[]; language: JourneyLanguage; prefix: string }) {
  const issue = issues.find(row => row.field === field);
  return issue ? <p id={`${prefix}-${field}-error`} className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-950">{journeyIssueText(issue, language)}</p> : null;
}
