import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import ApplicationDetail from "@/pages/ApplicationDetail";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import Settings from "@/pages/Settings";
import CorrectionForm from "@/pages/CorrectionForm";
import Applications from "@/pages/Applications";
import FindApplication from "@/pages/FindApplication";
import PendingApplications from "@/pages/PendingApplications";
import MigrateData from "@/pages/MigrateData";

function Router({ isAuthenticated }: { isAuthenticated: boolean }) {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        {isAuthenticated ? (
          <Redirect to="/cms-portal/dashboard" />
        ) : (
          <Redirect to="/login" />
        )}
      </Route>
      <Route path="/cms-portal/dashboard">
        {isAuthenticated ? <Dashboard /> : <Redirect to="/login" />}
      </Route>
      <Route path="/cms-portal/applications">
        {isAuthenticated ? <Applications /> : <Redirect to="/login" />}
      </Route>
      <Route path="/cms-portal/pending-applications">
        {isAuthenticated ? <PendingApplications /> : <Redirect to="/login" />}
      </Route>
      <Route path="/cms-portal/find-application">
        {isAuthenticated ? <FindApplication /> : <Redirect to="/login" />}
      </Route>
      <Route path="/cms-portal/profile">
        {isAuthenticated ? <Profile /> : <Redirect to="/login" />}
      </Route>
      <Route path="/cms-portal/settings">
        {isAuthenticated ? <Settings /> : <Redirect to="/login" />}
      </Route>
      <Route path="/cms-portal/application-detail/:id">
        {isAuthenticated ? <ApplicationDetail /> : <Redirect to="/login" />}
      </Route>
      <Route path="/cms-portal/new-correction">
        {isAuthenticated ? <CorrectionForm /> : <Redirect to="/login" />}
      </Route>
      <Route path="/cms-portal/migrate-data">
        {isAuthenticated ? <MigrateData /> : <Redirect to="/login" />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = () => {
      const token = localStorage.getItem("auth_token");
      if (token) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    };

    checkAuth();
    setIsLoading(false);

    // Listen for storage changes (when login happens)
    window.addEventListener("storage", checkAuth);
    return () => window.removeEventListener("storage", checkAuth);
  }, []);

  // Add logout function to window for use in PortalLayout
  useEffect(() => {
    (window as any).handleLogout = () => {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      setIsAuthenticated(false);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router isAuthenticated={isAuthenticated} />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
