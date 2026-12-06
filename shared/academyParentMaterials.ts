export const academyParentMaterials = {
  en: {
    pdf: "/manus-storage/public/ai-academy-parent-guide-en_01938fbc.pdf",
    pptx: "/manus-storage/public/ai-academy-parent-guide-en_2458435c.pptx",
  },
  es: {
    pdf: "/manus-storage/public/ai-academy-parent-guide-es_4848cffc.pdf",
    pptx: "/manus-storage/public/ai-academy-parent-guide-es_90a79f17.pptx",
  },
} as const;

export const academyBotanyGuides = [
  { id: "chickpea", title: { en: "Chickpeas: seed to harvest", es: "Garbanzo: de la semilla a la cosecha" }, url: "/manus-storage/public/chickpea-guide_3fd70aff.jpeg" },
  { id: "milpa", title: { en: "Milpa: corn, beans and squash", es: "Milpa: maíz, frijol y calabaza" }, url: "/manus-storage/public/milpa-guide_8f5f7dfb.jpeg" },
  { id: "chile", title: { en: "Chiles: germinate, transplant, grow", es: "Chile: germinar, trasplantar y crecer" }, url: "/manus-storage/public/chile-guide_42da026c.jpeg" },
] as const;
