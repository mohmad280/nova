import { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  CalendarDays, 
  BookOpen, 
  User as UserIcon,
  LogOut,
  CalendarPlus,
  Users,
  BarChart,
  Bell,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen w-full bg-background items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <>{children}</>;
  }

  const role = user.role;

  let navItems = [];
  
  if (role === 'student') {
    navItems = [
      { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
      { name: 'Discover Events', path: '/student/events', icon: CalendarDays },
      { name: 'My Events', path: '/student/my-events', icon: BookOpen },
      { name: 'Learning Path', path: '/student/learning-path', icon: Sparkles },
      { name: 'Profile', path: '/student/profile', icon: UserIcon },
    ];
  } else if (role === 'organizer') {
    navItems = [
      { name: 'Dashboard', path: '/organizer/dashboard', icon: LayoutDashboard },
      { name: 'Manage Events', path: '/organizer/events', icon: CalendarDays },
      { name: 'AI Planner', path: '/organizer/ai-planner', icon: Sparkles },
      { name: 'Notifications', path: '/organizer/notifications', icon: Bell },
    ];
  } else if (role === 'admin') {
    navItems = [
      { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
      { name: 'All Events', path: '/admin/events', icon: CalendarDays },
      { name: 'Users', path: '/admin/users', icon: Users },
      { name: 'Analytics', path: '/admin/analytics', icon: BarChart },
    ];
  }

  return (
    <div className="flex min-h-[100dvh] w-full flex-col md:flex-row bg-background">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r bg-card flex-shrink-0 flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
              <CalendarDays className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-card-foreground">Nexus Events</span>
          </div>
        </div>
        
        <div className="px-4 py-4 flex-1 flex flex-col gap-1 overflow-y-auto">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2 mt-4 first:mt-0">
            {role.toUpperCase()} MENU
          </div>
          {navItems.map((item) => (
            <Link key={item.path} href={item.path} className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
              location === item.path || location.startsWith(item.path + '/')
                ? "bg-primary/10 text-primary" 
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}>
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          ))}
        </div>

        <div className="p-4 border-t border-border mt-auto">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-semibold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium truncate">{user.name}</span>
              <span className="text-xs text-muted-foreground truncate">{user.email}</span>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-start text-muted-foreground" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Log out
          </Button>
        </div>
      </aside>

      {/* Mobile Header (visible only on small screens) */}
      <header className="md:hidden h-16 border-b bg-card flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
            <CalendarDays className="h-5 w-5" />
          </div>
          <span className="font-bold tracking-tight">Nexus Events</span>
        </div>
        <Button variant="ghost" size="icon" onClick={logout}>
          <LogOut className="h-5 w-5 text-muted-foreground" />
        </Button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Navigation */}
        <nav className="md:hidden flex overflow-x-auto border-b bg-card px-2 py-2 hide-scrollbar">
          {navItems.map((item) => (
            <Link key={item.path} href={item.path} className={cn(
              "flex items-center whitespace-nowrap gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors mx-1",
              location === item.path || location.startsWith(item.path + '/')
                ? "bg-primary text-primary-foreground" 
                : "bg-secondary text-secondary-foreground"
            )}>
              {item.name}
            </Link>
          ))}
        </nav>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}