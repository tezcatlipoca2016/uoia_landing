import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense } from "react";
import { useLanguage } from "./contexts/LanguageContext";
import { resolveRoute } from "@shared/routePolicy";
import RouteMetadata from "./components/RouteMetadata";
const NotFound = lazy(() => import("@/pages/NotFound"));
import { Route, Switch } from "wouter";
import { useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
const Home = lazy(() => import("./pages/Home"));
const Athletics = lazy(() => import("./pages/Athletics"));
const Apply = lazy(() => import("./pages/Apply"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const Portal = lazy(() => import("./pages/Portal"));
const Contact = lazy(() => import("./pages/Contact"));
const About = lazy(() => import("./pages/About"));
const MediaHub = lazy(() => import("./pages/MediaHub"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const PaymentCancel = lazy(() => import("./pages/PaymentCancel"));
// Public Blog
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const AIAcademy = lazy(() => import("./pages/AIAcademy"));
const SteamCurriculum = lazy(() => import("./pages/SteamCurriculum"));
const Polyglot = lazy(() => import("./pages/Polyglot"));
const GapYearUnavailable = lazy(() => import("./pages/GapYearUnavailable"));
const CoachTraining = lazy(() => import("./pages/CoachTraining"));
const TeacherTraining = lazy(() => import("./pages/TeacherTraining"));
const ScheduleVisit = lazy(() => import("./pages/ScheduleVisit"));
const StudentJournal = lazy(() => import("./pages/StudentJournal"));
const JournalEntry = lazy(() => import("./pages/JournalEntry"));
// CMS Pages
const CMSDashboard = lazy(() => import("./pages/cms/CMSDashboard"));
const CMSBlogList = lazy(() => import("./pages/cms/CMSBlogList"));
const CMSBlogEditor = lazy(() => import("./pages/cms/CMSBlogEditor"));
const CMSPageContent = lazy(() => import("./pages/cms/CMSPageContent"));
const CMSStaff = lazy(() => import("./pages/cms/CMSStaff"));
const CMSMediaLibrary = lazy(() => import("./pages/cms/CMSMediaLibrary"));
const CMSSiteSettings = lazy(() => import("./pages/cms/CMSSiteSettings"));
const NewsletterPopup = lazy(() => import("./components/NewsletterPopup"));
const CompanyChat = lazy(() => import("./components/CompanyChat"));
import TranslationDomGuard from "./components/TranslationDomGuard";
import MetaPixel from "./components/MetaPixel";
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminSecurity = lazy(() => import("./pages/AdminSecurity"));
const AdminSetup = lazy(() => import("./pages/AdminSetup"));
const TrackSelection = lazy(() => import("./pages/TrackSelection"));
const EnglishPlacement = lazy(() => import("./pages/EnglishPlacement"));
const Careers = lazy(() => import("./pages/Careers"));
const Merch = lazy(() => import("./pages/Merch"));
const StaffGuard = lazy(() => import("./components/StaffGuard"));
const BecaPionerosIA = lazy(() => import("./pages/BecaPionerosIA"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const NewFamily = lazy(() => import("./pages/NewFamily"));
const AcademyData = lazy(() => import("./pages/AcademyData"));
const Worldschool = lazy(() => import("./pages/Worldschool"));
const StudentDashboard = lazy(() => import("./pages/StudentDashboard"));
const Enrollment = lazy(() => import("./pages/Enrollment"));
const SkateboardAcademy = lazy(() => import("./pages/SkateboardAcademy"));
const LearningSoftware = lazy(() => import("./pages/LearningSoftware"));
const SoftwareLicenseConfirmation = lazy(() => import("./pages/SoftwareLicenseConfirmation"));
const StudentSoftware = lazy(() => import("./pages/StudentSoftware"));
const ParentStories = lazy(() => import("./pages/ParentStories"));
const ConkalGuide = lazy(() => import("./pages/ConkalGuide"));

function RouteLoading() {
  const { language } = useLanguage();
  return <main className="min-h-[50vh] grid place-items-center" aria-busy="true"><p role="status">{language === "es" ? "Cargando…" : "Loading…"}</p></main>;
}

function Router() {
  return (
    <Switch>
      {/* Public pages */}
      <Route path={"/"} component={Home} />
      <Route path={"/athletics"} component={Athletics} />
      <Route path={"/international-athletics"} component={Athletics} />
      <Route path={"/skateboard-academy"} component={SkateboardAcademy} />
      <Route path={"/apply"} component={Apply} />
      <Route path={"/admissions"} component={Apply} />
      <Route path={"/enrollment"} component={Enrollment} />
      <Route path={"/schedule-visit"} component={ScheduleVisit} />
      <Route path={"/new-family"} component={NewFamily} />
      <Route path={"/conkal"} component={ConkalGuide} />
      <Route path={"/academy-data"} component={AcademyData} />
      <Route path={"/parent-stories/:slug"} component={ParentStories} />
      <Route path={"/parent-stories"} component={ParentStories} />
      <Route path={"/worldschool"} component={Worldschool} />
      <Route path={"/student-dashboard"} component={StudentDashboard} />
      <Route path={"/student/dashboard"} component={StudentDashboard} />
      <Route path={"/learning-software"} component={LearningSoftware} />
      <Route path={"/software-license-confirmation"} component={SoftwareLicenseConfirmation} />
      <Route path={"/student-software"} component={StudentSoftware} />
      <Route path={"/admin/login"} component={AdminLogin} />
      <Route path={"/admin/setup"} component={AdminSetup} />
      <Route path={"/admin/security"}>
        {() => <StaffGuard><AdminSecurity /></StaffGuard>}
      </Route>
      <Route path={"/admin"}>
        {() => (
          <StaffGuard>
            <AdminDashboard />
          </StaffGuard>
        )}
      </Route>
      <Route path={"/portal"} component={Portal} />
      <Route path={"/track"} component={Portal} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/privacy"} component={PrivacyPolicy} />
      <Route path={"/about"} component={About} />
      <Route path={"/media"} component={MediaHub} />
      <Route path={"/gallery"} component={MediaHub} />
      <Route path={"/payment-success"} component={PaymentSuccess} />
      <Route path={"/payment-cancel"} component={PaymentCancel} />
      <Route path={"/ai-academy"} component={AIAcademy} />
      <Route path={"/steam-curriculum"} component={SteamCurriculum} />
      <Route path={"/steam"} component={SteamCurriculum} />
      <Route path={"/polyglot"} component={Polyglot} />
      <Route path={"/polyglot-program"} component={Polyglot} />
      <Route path={"/gap-year"} component={GapYearUnavailable} />
      <Route path={"/gap-year-program"} component={GapYearUnavailable} />
      <Route path={"/international-coach-training"} component={CoachTraining} />
      <Route path={"/coach-training"} component={CoachTraining} />
      <Route path={"/teacher-training"} component={TeacherTraining} />
      <Route path={"/international-teacher-training"} component={TeacherTraining} />
      {/* Track Selection Form */}
      <Route path={"/track-selection"} component={TrackSelection} />
      <Route path={"/select-tracks"} component={TrackSelection} />
      <Route path={"/english-placement"} component={EnglishPlacement} />
      <Route path={"/english-level-check"} component={EnglishPlacement} />
      <Route path={"/careers"} component={Careers} />
      <Route path={"/merch"} component={Merch} />
      <Route path={"/beca2026"} component={BecaPionerosIA} />
      <Route path={"/beca-pioneros-ia"} component={BecaPionerosIA} />
      {/* Student Journal */}
      <Route path={"/journal"} component={StudentJournal} />
      <Route path={"/journal/:id"} component={JournalEntry} />
      <Route path={"/student/journal"} component={StudentJournal} />
      <Route path={"/student/journal/new"} component={StudentJournal} />
      <Route path={"/student/journal/:id"} component={JournalEntry} />
      {/* Public Blog */}
      <Route path={"/blog"} component={Blog} />
      <Route path={"/blog/:slug"} component={BlogPost} />
      {/* CMS Admin routes — protected by staff login */}
      <Route path={"/cms"}>
        {() => <StaffGuard><CMSDashboard /></StaffGuard>}
      </Route>
      <Route path={"/cms/blog"}>
        {() => <StaffGuard><CMSBlogList /></StaffGuard>}
      </Route>
      <Route path={"/cms/blog/new"}>
        {() => <StaffGuard><CMSBlogEditor /></StaffGuard>}
      </Route>
      <Route path={"/cms/blog/:id"}>
        {() => <StaffGuard><CMSBlogEditor /></StaffGuard>}
      </Route>
      <Route path={"/cms/pages"}>
        {() => <StaffGuard><CMSPageContent /></StaffGuard>}
      </Route>
      <Route path={"/cms/staff"}>
        {() => <StaffGuard><CMSStaff /></StaffGuard>}
      </Route>
      <Route path={"/cms/media"}>
        {() => <StaffGuard><CMSMediaLibrary /></StaffGuard>}
      </Route>
      <Route path={"/cms/settings"}>
        {() => <StaffGuard><CMSSiteSettings /></StaffGuard>}
      </Route>
      {/* Fallback */}
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [location] = useLocation();
  const policy = resolveRoute(location);
  const showOverlays = policy?.status === 200 && policy.route.overlays;

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
          <TooltipProvider>
            <TranslationDomGuard />
            <RouteMetadata />
            <Toaster />
            <MetaPixel />
            {showOverlays && <Suspense fallback={null}><NewsletterPopup /><CompanyChat /></Suspense>}
            <Suspense fallback={<RouteLoading />}><Router /></Suspense>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
