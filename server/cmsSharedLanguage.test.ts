import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("CMS shared language support", () => {
  it("uses language context for CMS navigation and staff-session controls", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/components/CMSLayout.tsx"), "utf8");
    expect(source).toContain('useLanguage');
    expect(source).toContain('labelKey: "cms.sidebar.dashboard"');
    expect(source).toContain('t("cms.sidebar.admissions")');
    expect(source).toContain('t("cms.access.signOut")');
  });

  it("includes matching English and Spanish CMS access messaging", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/contexts/LanguageContext.tsx"), "utf8");
    expect(source).toContain('"cms.access.required": "CMS Access Required"');
    expect(source).toContain('"cms.access.required": "Se requiere acceso al CMS"');
  });

  it("uses shared CMS translations in the dashboard and includes both language values", () => {
    const dashboard = readFileSync(resolve(process.cwd(), "client/src/pages/cms/CMSDashboard.tsx"), "utf8");
    const translations = readFileSync(resolve(process.cwd(), "client/src/contexts/LanguageContext.tsx"), "utf8");

    expect(dashboard).toContain('const { language, t } = useLanguage()');
    expect(dashboard).toContain('t("cms.dash.title")');
    expect(dashboard).toContain('t("cms.dash.quickActions")');
    expect(dashboard).toContain('t("cms.dash.admissionsOverview")');
    expect(dashboard).toContain('t(`crm.status.${status}`)');
    expect(dashboard).toContain('t(`cms.category.${category}`)');
    expect(translations).toContain('"cms.dash.admissionsOverview": "Admissions Overview"');
    expect(translations).toContain('"cms.dash.admissionsOverview": "Resumen de Admisiones"');
    expect(translations).toContain('"crm.status.under_review": "Under Review"');
    expect(translations).toContain('"crm.status.under_review": "En revisión"');
  });

  it("uses shared translations for CMS blog list controls and dynamic metadata", () => {
    const blogList = readFileSync(resolve(process.cwd(), "client/src/pages/cms/CMSBlogList.tsx"), "utf8");
    const translations = readFileSync(resolve(process.cwd(), "client/src/contexts/LanguageContext.tsx"), "utf8");

    expect(blogList).toContain('const { language, t } = useLanguage()');
    expect(blogList).toContain('t("cms.blog.subtitle")');
    expect(blogList).toContain('t("cms.blog.search")');
    expect(blogList).toContain('t("cms.blog.confirmDelete")');
    expect(blogList).toContain('t(`cms.category.${category}`)');
    expect(translations).toContain('"cms.blog.subtitle": "Create and manage news, announcements, and articles."');
    expect(translations).toContain('"cms.blog.subtitle": "Crea y administra noticias, anuncios y artículos."');
  });

  it("uses shared translations for CMS blog editor tools, publishing, and post metadata", () => {
    const editor = readFileSync(resolve(process.cwd(), "client/src/pages/cms/CMSBlogEditor.tsx"), "utf8");
    const translations = readFileSync(resolve(process.cwd(), "client/src/contexts/LanguageContext.tsx"), "utf8");

    expect(editor).toContain('const { language, t } = useLanguage()');
    expect(editor).toContain('title={t("cms.editor.undo")}');
    expect(editor).toContain('t("cms.editor.publishSettings")');
    expect(editor).toContain('t(`cms.category.${c}`)');
    expect(editor).toContain('toLocaleDateString(language === "es" ? "es-MX" : "en-US")');
    expect(translations).toContain('"cms.editor.uploadComputer": "Upload Image from Computer"');
    expect(translations).toContain('"cms.editor.uploadComputer": "Subir imagen desde el equipo"');
  });

  it("uses shared translations for CMS page-content editing controls and custom-block feedback", () => {
    const pages = readFileSync(resolve(process.cwd(), "client/src/pages/cms/CMSPageContent.tsx"), "utf8");
    const translations = readFileSync(resolve(process.cwd(), "client/src/contexts/LanguageContext.tsx"), "utf8");

    expect(pages).toContain('const { language, t } = useLanguage()');
    expect(pages).toContain('t("cms.pages.selectPageToEdit")');
    expect(pages).toContain('t(`cms.pages.field.${field.key}`)');
    expect(pages).toContain('t("cms.pages.addCustomTitle")');
    expect(pages).toContain('toLocaleDateString(language === "es" ? "es-MX" : "en-US")');
    expect(translations).toContain('"cms.pages.addCustom": "Add Custom Block"');
    expect(translations).toContain('"cms.pages.addCustom": "Agregar Bloque Personalizado"');
  });

  it("uses shared translations for CMS staff-management roles, controls, and feedback", () => {
    const staff = readFileSync(resolve(process.cwd(), "client/src/pages/cms/CMSStaff.tsx"), "utf8");
    const translations = readFileSync(resolve(process.cwd(), "client/src/contexts/LanguageContext.tsx"), "utf8");

    expect(staff).toContain('const { t } = useLanguage()');
    expect(staff).toContain('t(`cms.staff.role.${role}`)');
    expect(staff).toContain('t("cms.staff.confirmRemove")');
    expect(staff).toContain('t("cms.staff.selectDepartment")');
    expect(translations).toContain('"cms.staff.role.admin": "Admin"');
    expect(translations).toContain('"cms.staff.role.admin": "Administrador"');
  });

  it("uses shared translations for CMS site-settings groups, labels, and feedback", () => {
    const settings = readFileSync(resolve(process.cwd(), "client/src/pages/cms/CMSSiteSettings.tsx"), "utf8");
    const translations = readFileSync(resolve(process.cwd(), "client/src/contexts/LanguageContext.tsx"), "utf8");

    expect(settings).toContain('const { t } = useLanguage()');
    expect(settings).toContain('t(`cms.settings.group.${group}`)');
    expect(settings).toContain('t("cms.settings.addCustom")');
    expect(settings).toContain('t("cms.settings.notSaved")');
    expect(translations).toContain('"cms.settings.seed": "Seed Defaults"');
    expect(translations).toContain('"cms.settings.seed": "Cargar predeterminados"');
  });

  it("uses shared translations for the admissions CRM dashboard, journal review, and email controls", () => {
    const dashboard = readFileSync(resolve(process.cwd(), "client/src/pages/AdminDashboard.tsx"), "utf8");
    const translations = readFileSync(resolve(process.cwd(), "client/src/contexts/LanguageContext.tsx"), "utf8");

    expect(dashboard).toContain('const { language, t } = useLanguage()');
    expect(dashboard).toContain('t(`crm.status.${status}`)');
    expect(dashboard).toContain('t(`crm.tab.${tab}`)');
    expect(dashboard).toContain('t("crm.journal.adminReview")');
    expect(dashboard).toContain('t("crm.email.reply")');
    expect(dashboard).toContain('t("crm.tracks.title")');
    expect(dashboard).toContain('t("crm.staffApps.allStatus")');
    expect(dashboard).toContain('t("crm.staffApps.notes")');
    expect(dashboard).toContain('t("crm.tours.title")');
    expect(dashboard).toContain('t("crm.tours.updateStatus")');
    expect(dashboard).toContain('t("crm.staff.title")');
    expect(dashboard).toContain('t("crm.staff.resetPassword")');
    expect(dashboard).toContain('t("crm.google.title")');
    expect(dashboard).toContain('t("crm.google.howSteps")');
    expect(dashboard).toContain('t("crm.templates.title")');
    expect(dashboard).toContain('t(`crm.templates.${template.category}`)');
    expect(dashboard).toContain('t("crm.templates.deleteConfirm")');
    expect(translations).toContain('"crm.tab.pipeline": "Admissions Pipeline"');
    expect(translations).toContain('"crm.tab.pipeline": "Proceso de admisiones"');
    expect(translations).toContain('"crm.email.reply": "Reply by Email"');
    expect(translations).toContain('"crm.email.reply": "Responder por correo"');
    expect(translations).toContain('"crm.tracks.title": "Track Selections"');
    expect(translations).toContain('"crm.tracks.title": "Selección de trayectorias"');
    expect(translations).toContain('"crm.staffApps.allStatus": "All statuses"');
    expect(translations).toContain('"crm.staffApps.allStatus": "Todos los estados"');
    expect(translations).toContain('"crm.tours.title": "Tour & Visit Requests"');
    expect(translations).toContain('"crm.tours.title": "Solicitudes de recorridos y visitas"');
    expect(translations).toContain('"crm.staff.title": "Staff Accounts"');
    expect(translations).toContain('"crm.staff.title": "Cuentas de personal"');
    expect(translations).toContain('"crm.google.title": "Google Admin Whitelist"');
    expect(translations).toContain('"crm.google.title": "Lista autorizada de administradores de Google"');
    expect(translations).toContain('"crm.templates.title": "Email Templates"');
    expect(translations).toContain('"crm.templates.title": "Plantillas de correo"');
  });
});
