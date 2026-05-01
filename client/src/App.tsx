import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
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

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/athletics"} component={Athletics} />
      <Route path={"/international-athletics"} component={Athletics} />
      <Route path={"/apply"} component={Apply} />
      <Route path={"/admissions"} component={Apply} />
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/portal"} component={Portal} />
      <Route path={"/track"} component={Portal} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/about"} component={About} />
      <Route path={"/media"} component={MediaHub} />
      <Route path={"/gallery"} component={MediaHub} />
      <Route path={"/payment-success"} component={PaymentSuccess} />
      <Route path={"/payment-cancel"} component={PaymentCancel} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
