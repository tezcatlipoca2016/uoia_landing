import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  StudentCouncilVotingCard,
  StudentDashboardContent,
} from "../client/src/pages/StudentDashboard";
import { STUDENT_COUNCIL_VOTING_URL } from "../client/src/lib/studentCouncilVoting";
import { studentCouncilCandidates } from "../client/src/lib/studentCouncilCandidates";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

const canonicalDestination = "https://uoiaballot-fkfxckva.manus.space/";
const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const renderCard = (isSpanish: boolean) => renderToStaticMarkup(
  React.createElement(StudentCouncilVotingCard, { isSpanish }),
);
const renderDashboard = (isSpanish: boolean) => renderToStaticMarkup(
  React.createElement(Router, { ssrPath: "/student-dashboard" },
    React.createElement(StudentDashboardContent, { isSpanish })),
);

describe("Student Council voting presentation", () => {
  it("preserves the owner's nine exact names and order without extra personal or ballot data", () => {
    expect(studentCouncilCandidates.map(candidate => candidate.name)).toEqual(["Aiko", "Eduardo", "Violeta", "Stella", "Charley", "Quin", "Gram", "Laura", "Tonatiuh"]);
    expect(new Set(studentCouncilCandidates.map(candidate => candidate.id)).size).toBe(9);
    expect(Object.isFrozen(studentCouncilCandidates)).toBe(true);
    for (const candidate of studentCouncilCandidates) {
      expect(Object.keys(candidate).sort()).toEqual(["id", "name"]);
      expect(Object.isFrozen(candidate)).toBe(true);
    }
  });

  it.each([false, true])("shows nine equal, accessible photo placeholders and clearly pending details (Spanish: %s)", isSpanish => {
    const html = renderCard(isSpanish);
    expect([...html.matchAll(/data-council-candidate="([^"]+)"/g)].map(match => match[1])).toEqual(studentCouncilCandidates.map(candidate => candidate.id));
    expect([...html.matchAll(/<h4[^>]*>([^<]+)<\/h4>/g)].map(match => match[1])).toEqual(studentCouncilCandidates.map(candidate => candidate.name));
    expect(html.match(/data-candidate-photo="placeholder"/g)).toHaveLength(9);
    expect(html.match(/role="img"/g)).toHaveLength(9);
    expect(html.match(/aspect-\[4\/3\]/g)).toHaveLength(9);
    for (const candidate of studentCouncilCandidates) {
      expect(html).toContain(isSpanish ? `Imagen provisional para ${candidate.name}; foto pendiente` : `Temporary placeholder for ${candidate.name}; photo pending`);
    }
    expect(html).toContain(isSpanish ? "Foto próximamente" : "Photo coming soon");
    expect(html).toContain(isSpanish ? "no una boleta de votación" : "not a ballot");
    expect(html).toContain(isSpanish ? "las fotos y los cargos del consejo" : "Photos and council positions will be added soon");
    expect(html).not.toMatch(/<img\b|<iframe\b|\b(?:President|Secretary|Treasurer|Presidente|Secretario|Tesorero)\b/);
    expect(renderDashboard(isSpanish)).toContain('href="#student-council-voting"');
  });

  it.each([false, true])("links only to the exact canonical ballot portal safely (Spanish: %s)", isSpanish => {
    expect(STUDENT_COUNCIL_VOTING_URL).toBe(canonicalDestination);
    const html = renderCard(isSpanish);
    const anchors = [...html.matchAll(/<a\b[^>]*>/g)].map(match => match[0]);
    expect(anchors).toHaveLength(1);
    expect(anchors[0]).toContain(`href="${canonicalDestination}"`);
    expect(anchors[0]).toContain('target="_blank"');
    expect(anchors[0]).toContain('rel="noopener noreferrer"');
    const url = new URL(anchors[0].match(/href="([^"]+)"/)![1]);
    expect(url.search).toBe("");
    expect(url.hash).toBe("");
    expect(url.username).toBe("");
    expect(url.password).toBe("");
    expect(html).toContain(isSpanish ? "Se abre en una pestaña nueva" : "Opens in a new tab");
  });

  it.each([false, true])("renders protected native copy and separate voting credentials, not school software access (Spanish: %s)", isSpanish => {
    const html = renderCard(isSpanish);
    const text = html.replace(/<[^>]*>/g, "");
    expect(html).toContain(`lang="${isSpanish ? "es" : "en"}" translate="no"`);
    expect(html).toContain('class="notranslate ');
    expect(html).toContain('aria-labelledby="student-council-voting-title"');
    expect(html).toContain('id="student-council-voting-title"');
    expect(text).toContain(isSpanish ? "Votación del Consejo Estudiantil" : "Student Council Voting");
    expect(text).toContain(isSpanish ? "Votación especial · Participación estudiantil" : "Special voting · Student voice");
    expect(text).toContain(isSpanish ? "Conoce a los candidatos" : "Meet the candidates");
    expect(text).toContain(isSpanish ? "Usa tu ID de estudiante y el código privado de votación que te entregó tu docente." : "Use your student ID and the private voting code your teacher provided.");
    expect(text).toContain(isSpanish ? "Tu código de votación es distinto del código del software escolar; no lo compartas." : "Your voting code is separate from the school software code; keep it private.");
    expect(text).toContain(isSpanish ? "Vota solo en el portal oficial." : "Vote only on the official portal.");
    expect(text).toContain(isSpanish ? "Abrir votación estudiantil" : "Open student voting");
    expect(text).not.toContain(isSpanish ? "Open student voting" : "Abrir votación estudiantil");
    expect(html).not.toContain('href="/student-software"');
  });

  it.each([false, true])("keeps voting external without dates, election status, embedded ballots or voter credentials (Spanish: %s)", isSpanish => {
    const html = renderCard(isSpanish);
    const text = html.replace(/<[^>]*>/g, "");
    expect(html).not.toMatch(/<(?:iframe|form|input|select|textarea|button|script|time)\b|\bdatetime=|\bon(?:click|submit)=/i);
    expect(html).not.toMatch(/studentName|studentEmail|student_id|votingCode=|privateCode=|accessToken|staffToken|customer_email|(?:[?#&]|&amp;)ticket=/i);
    expect(text).not.toMatch(/\b20\d{2}\b|\b\d{1,2}[/-]\d{1,2}\b|\b(?:January|February|March|April|May|June|July|August|September|October|November|December|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/i);
    expect(text).not.toMatch(/(?:voting|polls?|election)\s+(?:is\s+|are\s+)?(?:now\s+)?(?:open|closed|live|starts?|ends?|results?)|(?:votación|elección|urnas)\s+(?:está\s+|están\s+)?(?:abierta|cerrada|activa|comienza|termina)|\b(?:deadline|fecha límite|results|resultados)\b/i);
    const dashboard = source("client/src/pages/StudentDashboard.tsx");
    const cardSource = dashboard.slice(dashboard.indexOf("export function StudentCouncilVotingCard"), dashboard.indexOf("/** Standalone public content"));
    expect(cardSource).not.toMatch(/\b(?:fetch|useAuth|useMutation|useQuery|localStorage|sessionStorage)\b|trpc\.|<iframe|<form|onSubmit|onClick/);
  });

  it.each([false, true])("renders the voting card after school-code guidance without replacing the portal or seven-resource directory (Spanish: %s)", isSpanish => {
    const html = renderDashboard(isSpanish);
    const votingCard = html.match(/<section id="student-council-voting"[\s\S]*?<\/section>/)?.[0];
    expect(votingCard).toBe(renderCard(isSpanish));
    expect(html.match(/id="student-council-voting"/g)).toHaveLength(1);
    expect(html.indexOf('id="student-included-software"')).toBeLessThan(html.indexOf('id="student-council-voting"'));
    expect(html.indexOf('id="student-council-voting"')).toBeLessThan(html.indexOf('id="student-resources"'));
    expect(html).toContain('href="/student-software"');
    expect(html).toContain('href="https://uni1starstimeback.click/login"');
    expect([...html.matchAll(/data-resource-id="([^"]+)"/g)].map(match => match[1])).toEqual([
      "uni-forex", "uni1-stars-fc", "worldschool-yucatan", "typebridge", "starnetquest", "amoxcalli", "steam-arcade",
    ]);
  });

  it("shares the Student Life voting config across desktop/mobile and uses the shared destination in the dashboard", () => {
    const nav = source("client/src/components/NavBar.tsx");
    const dashboard = source("client/src/pages/StudentDashboard.tsx");
    for (const file of [nav, dashboard]) {
      expect(file).toContain('import { STUDENT_COUNCIL_VOTING_URL } from "@/lib/studentCouncilVoting"');
      expect(file).not.toContain(canonicalDestination);
    }
    const studentLife = nav.slice(nav.indexOf('label: "Student Life"'), nav.indexOf('label: "Admissions"'));
    expect(studentLife).toMatch(/label: "Student Council Voting", labelEs: "Votación del Consejo Estudiantil", href: STUDENT_COUNCIL_VOTING_URL[^\n]+external: true/);
    expect(nav.match(/href: STUDENT_COUNCIL_VOTING_URL/g)).toHaveLength(1);
    // One typed native renderer is shared across both menus; no duplicated unsafe path.
    expect(nav).toContain("<NavigationLinks group={group}");
    expect(nav).toContain("<NavigationLinks group={EXISTING_FAMILIES}");
    expect(nav).toContain('href={child.href} target="_blank" rel="noopener noreferrer"');
    expect(nav).toContain('navigationLabel(child, language)');
    expect(nav).toContain('navigationDescription(child, language)');
    expect(nav).toContain('translate="no"');
    expect(dashboard).toContain('<StudentCouncilVotingCard isSpanish={isSpanish} />');
    expect(nav).toContain('href: "https://uniforex-gwqvmkys.manus.space/"');
    expect(studentLife).toContain('href: "https://uni1stars-e47huwxu.manus.space/"');
    expect(nav).toContain('href: "https://uni1starstimeback.click/login"');
  });

  it("describes world educational games and three-tool licenses with protected native bilingual copy", () => {
    const nav = source("client/src/components/NavBar.tsx");
    const software = nav.split("\n").find(line => line.includes('label: "Learning Software & Licenses"'))!;
    expect(software).toContain('href: "/learning-software"');
    const descriptions = [...software.matchAll(/desc(?:Es)?: "([^"]+)"/g)].map(match => match[1]);
    expect(descriptions).toHaveLength(2);
    expect(descriptions[0]).toMatch(/learning tools/i);
    expect(descriptions[0]).toMatch(/world.*educational games/i);
    expect(descriptions[0]).toMatch(/three-tool licenses/i);
    expect(descriptions[1]).toMatch(/herramientas/i);
    expect(descriptions[1]).toMatch(/juegos educativos.*mundo/i);
    expect(descriptions[1]).toMatch(/licencias.*tres/i);
    expect(nav).toContain('navigationDescription(child, language)');
    expect(nav).toContain('translate="no"');
  });
});
