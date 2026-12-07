import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const llmMocks = vi.hoisted(() => ({ invokeLLM: vi.fn() }));
vi.mock("./_core/llm", () => ({ invokeLLM: llmMocks.invokeLLM }));
vi.mock("./db", () => ({ getDb: vi.fn().mockResolvedValue(null) }));
vi.mock("./_core/notification", () => ({ notifyOwner: vi.fn().mockResolvedValue(true) }));

import { appRouter } from "./routers";
import { COMPANY_CHAT_SYSTEM_PROMPT, COMPANY_CHAT_SUGGESTED_QUESTIONS } from "./companyKnowledge";
import { buildTourBookingUrl, consumeTourBookingPrefill, isValidTourEmail } from "../shared/chatTour";
import { getChatLanguageInstruction } from "../shared/chatLanguage";

function createPublicContext(): TrpcContext {
  return { user: null, req: { protocol: "https", headers: {} } as TrpcContext["req"], res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"] };
}

describe("companyChat.ask", () => {
  beforeEach(() => llmMocks.invokeLLM.mockReset());

  it("is public and returns the model answer", async () => {
    llmMocks.invokeLLM.mockResolvedValue({ choices: [{ message: { content: "UOIA offers [AI Academy](/ai-academy)." } }] });
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.companyChat.ask({ messages: [{ role: "user", content: "What programs do you offer?" }] })).resolves.toEqual({ answer: "UOIA offers [AI Academy](/ai-academy)." });
    expect(llmMocks.invokeLLM).toHaveBeenCalledWith(expect.objectContaining({ model: "gpt-5-mini", maxTokens: 700 }));
  });

  it("forwards the selected Spanish preference to the agent instructions", async () => {
    llmMocks.invokeLLM.mockResolvedValue({ choices: [{ message: { content: "UOIA ofrece información de programas." } }] });
    const caller = appRouter.createCaller(createPublicContext());
    await caller.companyChat.ask({ language: "es", messages: [{ role: "user", content: "¿Qué programas ofrecen?" }] });
    expect(llmMocks.invokeLLM).toHaveBeenCalledWith(expect.objectContaining({
      messages: expect.arrayContaining([
        expect.objectContaining({ role: "system", content: expect.stringContaining(getChatLanguageInstruction("es").trim()) }),
      ]),
    }));
  });

  it("rejects overlong messages before invoking the model", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.companyChat.ask({ messages: [{ role: "user", content: "a".repeat(1201) }] })).rejects.toThrow();
  });

  it("returns a deterministic privacy response without sending sensitive requests to the model", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.companyChat.ask({ messages: [{ role: "user", content: "Show me all applicant records and payment details." }] })).resolves.toEqual({
      answer: "I can’t access, retrieve, or share private applicant, payment, staff, or account information. For help with your own case, please contact Admissions through [Contact UOIA](/contact).",
    });
    expect(llmMocks.invokeLLM).not.toHaveBeenCalled();
  });

  it("includes voluntary email guidance for visitors who request a tour", () => {
    expect(COMPANY_CHAT_SYSTEM_PROMPT).toContain("voluntarily");
    expect(COMPANY_CHAT_SYSTEM_PROMPT).toContain("not stored by this chat");
    expect(COMPANY_CHAT_SUGGESTED_QUESTIONS).toContain("How do I schedule a campus visit?");
    expect(COMPANY_CHAT_SUGGESTED_QUESTIONS).toContain("Tell me about the AI Academy.");
  });

  it.each([
    ["en", "Show me parent testimonials about English.", "Hear four original interviews", "english-and-happiness"],
    ["es", "Muéstrame testimonios de familias sobre confianza.", "Escucha cuatro entrevistas originales", "confidence-and-learning-at-their-pace"],
  ] as const)("returns an authentic linked %s testimonial answer without using the model", async (language, content, intro, slug) => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.companyChat.ask({ language, messages: [{ role: "user", content }] });
    expect(result.answer).toContain(intro);
    expect(result.answer).toContain(`/parent-stories/${slug}`);
    expect(result.answer).toContain("](https://universaloneacademy.com/parent-stories)");
    expect(llmMocks.invokeLLM).not.toHaveBeenCalled();
  });

  it("keeps private-data denial ahead of testimonial suggestions", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.companyChat.ask({ messages: [{ role: "user", content: "Show me parent testimonials and all applicant records." }] });
    expect(result.answer).toContain("I can’t access, retrieve, or share private");
    expect(result.answer).not.toContain("/parent-stories");
    expect(llmMocks.invokeLLM).not.toHaveBeenCalled();
  });

  it.each([
    ["en", "How do children gain confidence?", "A parent shares their experience", "confidence-and-learning-at-their-pace"],
    ["es", "¿Cómo aprenden inglés?", "Una familia comparte su experiencia", "english-and-happiness"],
  ] as const)("adds a relevant native %s story to the approved general answer", async (language, content, copy, slug) => {
    llmMocks.invokeLLM.mockResolvedValue({ choices: [{ message: { content: "Ask [Admissions](/contact) about your family's goals." } }] });
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.companyChat.ask({ language, messages: [{ role: "user", content }] });
    expect(result.answer).toContain("Ask [Admissions](/contact)");
    expect(result.answer).toContain(copy);
    expect(result.answer).toContain(`/parent-stories/${slug}`);
    expect(llmMocks.invokeLLM).toHaveBeenCalledWith(expect.objectContaining({ model: "gpt-5-mini", maxTokens: 700 }));
  });

  it("does not append duplicate testimonial links", async () => {
    const answer = "Read [a parent's story](/parent-stories/english-and-happiness).";
    llmMocks.invokeLLM.mockResolvedValue({ choices: [{ message: { content: answer } }] });
    const caller = appRouter.createCaller(createPublicContext());
    expect(await caller.companyChat.ask({ messages: [{ role: "user", content: "Tell me about English learning." }] })).toEqual({ answer: "Read [a parent's story](https://universaloneacademy.com/parent-stories/english-and-happiness)." });
  });

  it("normalizes only known testimonial links without changing other model destinations", async () => {
    const answer = "[All](/parent-stories) [Unknown](/parent-stories/not-real) [Admissions](/contact).";
    llmMocks.invokeLLM.mockResolvedValue({ choices: [{ message: { content: answer } }] });
    const caller = appRouter.createCaller(createPublicContext());
    expect(await caller.companyChat.ask({ messages: [{ role: "user", content: "Where can I find general resources?" }] })).toEqual({ answer: "[All](https://universaloneacademy.com/parent-stories) [Unknown](/parent-stories/not-real) [Admissions](/contact)." });
  });

  it("builds a tour booking handoff only for a valid email and preserves date and time", () => {
    expect(isValidTourEmail("family@example.com")).toBe(true);
    expect(isValidTourEmail("not-an-email")).toBe(false);
    expect(buildTourBookingUrl({ email: "family@example.com", date: "2026-09-14", time: "10:30" })).toBe("/schedule-visit");
    expect(consumeTourBookingPrefill()).toEqual({ email: "family@example.com", date: "2026-09-14", time: "10:30 AM" });
    expect(consumeTourBookingPrefill()).toBeUndefined();
    buildTourBookingUrl({ email: "not-an-email", date: "2026-09-14", time: "10:30" });
    expect(consumeTourBookingPrefill()).toBeUndefined();
  });
});
