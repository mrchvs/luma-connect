import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/lib/auth-context";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Members from "./pages/Members";
import Profile from "./pages/Profile";
import ProfileSettings from "./pages/ProfileSettings";
import Admin from "./pages/Admin";
import CommunityAsks from "./pages/CommunityAsks";
import Activity from "./pages/Activity";
import Accountability from "./pages/Accountability";
import InviteMember from "./pages/InviteMember";
import Homepage from "./pages/Homepage";
import Resources from "./pages/Resources";
import MomentumLanding from "./pages/MomentumLanding";
import MomentumJoin from "./pages/MomentumJoin";
import Privacy from "./pages/Privacy";
import Legal from "./pages/Legal";
import Workshops from "./pages/Workshops";
import Workshop from "./pages/Workshop";
import ContentList from "./pages/ContentList";
import ContentDetail from "./pages/ContentDetail";
import Tools from "./pages/Tools";
import NotFound from "./pages/NotFound";
import { FeedbackWidget } from "./components/FeedbackWidget";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Don't re-fetch just because the user switched browser tabs — it causes
      // forms with query-derived state to reset their unsaved edits.
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/homepage" element={<Homepage />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/members" element={<Members />} />
            <Route path="/profile/:userId" element={<Profile />} />
            <Route path="/profile/settings" element={<ProfileSettings />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/admin/:section" element={<Admin />} />
            <Route path="/admin/:section/:cycleSlug" element={<Admin />} />
            <Route path="/community-asks" element={<CommunityAsks />} />

            {/* Momentum routes */}
            <Route path="/momentum" element={<MomentumLanding />} />
            <Route path="/momentum/join/:cycleId" element={<MomentumJoin />} />
            <Route path="/momentum/:monthSlug" element={<Accountability />} />
            <Route path="/momentum/:monthSlug/:tab" element={<Accountability />} />
            <Route path="/momentum/:monthSlug/overview" element={<Accountability />} />

            {/* Legacy /accountability redirects */}
            <Route path="/accountability" element={<Navigate to="/momentum" replace />} />
            <Route path="/accountability/:monthSlug" element={<Navigate to="/momentum" replace />} />
            <Route path="/accountability/:monthSlug/:tab" element={<Navigate to="/momentum" replace />} />

            <Route path="/activity" element={<Activity />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/invite" element={<InviteMember />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/legal" element={<Legal />} />
            <Route path="/workshops" element={<Workshops />} />
            <Route path="/workshops/:slug" element={<Workshop />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/guides" element={<ContentList section="guides" />} />
            <Route path="/guides/:slug" element={<ContentDetail section="guides" />} />
            <Route path="/blog" element={<ContentList section="blog" />} />
            <Route path="/blog/:slug" element={<ContentDetail section="blog" />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <FeedbackWidget />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
