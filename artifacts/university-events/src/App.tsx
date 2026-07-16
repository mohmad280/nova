import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter } from 'wouter';

import { AuthProvider } from '@/hooks/use-auth';
import { Layout } from '@/components/layout';
import { RootRedirect } from '@/components/root-redirect';

import LoginPage from '@/pages/login';
import RegisterPage from '@/pages/register';

import StudentDashboard from '@/pages/student/dashboard';
import StudentEvents from '@/pages/student/events';
import StudentEventDetail from '@/pages/student/event-detail';
import StudentMyEvents from '@/pages/student/my-events';
import StudentLearningPath from '@/pages/student/learning-path';
import StudentProfile from '@/pages/student/profile';

import OrganizerDashboard from '@/pages/organizer/dashboard';
import OrganizerEvents from '@/pages/organizer/events';
import OrganizerEventForm from '@/pages/organizer/event-form';
import EventRegistrations from '@/pages/organizer/event-registrations';
import EventAttendance from '@/pages/organizer/event-attendance';
import EventFeedback from '@/pages/organizer/event-feedback';
import OrganizerAiPlanner from '@/pages/organizer/ai-planner';
import OrganizerNotifications from '@/pages/organizer/notifications';

import AdminDashboard from '@/pages/admin/dashboard';
import AdminEvents from '@/pages/admin/events';
import AdminUsers from '@/pages/admin/users';
import AdminAnalytics from '@/pages/admin/analytics';

import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={RootRedirect} />
      
      {/* Auth Routes */}
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />

      {/* Protected Routes Wrapper */}
      <Route path="/:role/:rest*">
        <Layout>
          <Switch>
            {/* Student Routes */}
            <Route path="/student/dashboard" component={StudentDashboard} />
            <Route path="/student/events" component={StudentEvents} />
            <Route path="/student/events/:id" component={StudentEventDetail} />
            <Route path="/student/my-events" component={StudentMyEvents} />
            <Route path="/student/learning-path" component={StudentLearningPath} />
            <Route path="/student/profile" component={StudentProfile} />
            
            {/* Organizer Routes */}
            <Route path="/organizer/dashboard" component={OrganizerDashboard} />
            <Route path="/organizer/events" component={OrganizerEvents} />
            <Route path="/organizer/events/new" component={OrganizerEventForm} />
            <Route path="/organizer/events/:id/edit" component={OrganizerEventForm} />
            <Route path="/organizer/events/:id/registrations" component={EventRegistrations} />
            <Route path="/organizer/events/:id/attendance" component={EventAttendance} />
            <Route path="/organizer/events/:id/feedback" component={EventFeedback} />
            <Route path="/organizer/ai-planner" component={OrganizerAiPlanner} />
            <Route path="/organizer/notifications" component={OrganizerNotifications} />
            
            {/* Admin Routes */}
            <Route path="/admin/dashboard" component={AdminDashboard} />
            <Route path="/admin/events" component={AdminEvents} />
            <Route path="/admin/users" component={AdminUsers} />
            <Route path="/admin/analytics" component={AdminAnalytics} />

            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;