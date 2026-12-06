import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import { useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Athletics from "./pages/Athletics";
import Apply from "./pages/Apply";
import AdminDashboard from "./pages/AdminDashboard";
import Portal from "./pages/Portal";
import Contact from "./pages/Contact";
import About from "./pages/About";
import MediaHub from "./pages/MediaHub";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";
// Public Blog
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import AIAcademy from "./pages/AIAcademy";
import SteamCurriculum from "./pages/SteamCurriculum";
import Polyglot from "./pages/Polyglot";
import GapYearUnavailable from "./pages/GapYearUnavailable";
import CoachTraining from "./pages/CoachTraining";
import ScheduleVisit from "./pages/ScheduleVisit";
import StudentJournal from "./pages/StudentJournal";
import JournalEntry from "./pages/JournalEntry";
// CMS Pages
import CMSDashboard from "./pages/cms/CMSDashboard";
import CMSBlogList from "./pages/cms/CMSBlogList";
import CMSBlogEditor from "./pages/cms/CMSBlogEditor";
import CMSPageContent from "./pages/cms/CMSPageContent";
import CMSStaff from "./pages/cms/CMSStaff";
import CMSMediaLibrary from "./pages/cms/CMSMediaLibrary";
import CMSSiteSettings from "./pages/cms/CMSSiteSettings";
import NewsletterPopup from "./components/NewsletterPopup";
import CompanyChat from "./components/CompanyChat";
import TranslationDomGuard from "./components/TranslationDomGuard";
import MetaPixel, { BECA_2026_META_PIXEL_ID } from "./components/MetaPixel";
import AdminLogin from "./pages/AdminLogin";
import AdminSetup from "./pages/AdminSetup";
import TrackSelection from "./pages/TrackSelection";
import EnglishPlacement from "./pages/EnglishPlacement";
import Careers from "./pages/Careers";
import Merch from "./pages/Merch";
import StaffGuard from "./components/StaffGuard";
import BecaPionerosIA from "./pages/BecaPionerosIA";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import NewFamily from "./pages/NewFamily";
import AcademyData from "./pages/AcademyData";
import Worldschool from "./pages/Worldschool";
import StudentDashboard from "./pages/StudentDashboard";
import Enrollment from "./pages/Enrollment";
import SkateboardAcademy from "./pages/SkateboardAcademy";
import LearningSoftware from "./pages/LearningSoftware";
import SoftwareLicenseConfirmation from "./pages/SoftwareLicenseConfirmation";
import StudentSoftware from "./pages/StudentSoftware";
import ParentStories from "./pages/ParentStories";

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
  const isUnavailableRoute = /^\/gap-year(?:-program)?\/?$/i.test(location);
  const isPrivateRoute = location.startsWith("/admin") || location.startsWith("/cms") || location.startsWith("/enrollment") || location.startsWith("/student-software") || isUnavailableRoute;
  const isCampaignRoute = location.startsWith("/beca2026") || location.startsWith("/beca-pioneros-ia");
  // Language changes use native React copy on every route. Keep marketing
  // overlays out of admissions and student workspaces as before.
  const isSignupRoute = location.startsWith("/apply") || location.startsWith("/admissions") || location.startsWith("/schedule-visit");
  const isStudentDashboard = location === "/student-dashboard" || location === "/student/dashboard";
  const isSoftwarePage = location === "/learning-software" || location === "/software-license-confirmation";
  const isParentStoryPage = location === "/parent-stories" || location.startsWith("/parent-stories/");

  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
          <TooltipProvider>
            <TranslationDomGuard />
            <Toaster />
            {!isPrivateRoute && <MetaPixel />}
            {!isPrivateRoute && isCampaignRoute && <MetaPixel pixelId={BECA_2026_META_PIXEL_ID} />}
            {!isPrivateRoute && !isCampaignRoute && !isSignupRoute && !isStudentDashboard && !isSoftwarePage && !isParentStoryPage && <><NewsletterPopup /><CompanyChat /></>}
            <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
