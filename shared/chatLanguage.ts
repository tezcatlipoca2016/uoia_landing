export type ChatLanguage = "en" | "es";

export const getChatLanguageInstruction = (language: ChatLanguage) =>
  language === "es"
    ? "\nRESPONSE LANGUAGE: Reply entirely in Spanish unless the visitor explicitly asks you to use English."
    : "\nRESPONSE LANGUAGE: Reply entirely in English unless the visitor explicitly asks you to use Spanish.";
