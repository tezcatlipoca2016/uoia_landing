import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const llmMocks = vi.hoisted(() => ({ invokeLLM: vi.fn() }));
vi.mock("./_core/llm", () => ({ invokeLLM: llmMocks.invokeLLM }));
vi.mock("./db", () => ({ getDb: vi.fn().mockResolvedValue(null) }));
vi.mock("./_core/notification", () => ({ notifyOwner: vi.fn().mockResolvedValue(true) }));

import { appRouter } from "./routers";
import { COMPANY_CHAT_SYSTEM_PROMPT, COMPANY_CHAT_SUGGESTED_QUESTIONS } from "./companyKnowledge";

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
  });
});
