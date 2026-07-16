import { ReactNode } from 'react';
import { useLocation, useParams, Link } from 'wouter';
import { useGetEvent } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Users, CheckSquare, MessageSquare, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export function OrganizerEventLayout({ children }: { children: ReactNode }) {
  const { id } = useParams();
  const eventId = parseInt(id || '0', 10);
  const [location, setLocation] = useLocation();

  const { data: event, isLoading } = useGetEvent(eventId, {
    query: { enabled: !!eventId, queryKey: ['/api/events', eventId] }
  });

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-[400px] w-full rounded-xl" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-6xl mx-auto text-center py-24">
        <h2 className="text-2xl font-bold">Event not found</h2>
        <Button variant="link" onClick={() => setLocation('/organizer/events')}>Return to events</Button>
      </div>
    );
  }

  const tabs = [
    { label: 'Registrations', path: `/organizer/events/${eventId}/registrations`, icon: Users },
    { label: 'Attendance', path: `/organizer/events/${eventId}/attendance`, icon: CheckSquare },
    { label: 'Feedback', path: `/organizer/events/${eventId}/feedback`, icon: MessageSquare },
  ];

  return (
    <div className="max-w-6xl mx-auto pb-12 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" onClick={() => setLocation('/organizer/events')} className="px-0 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Events
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/organizer/events/${eventId}/edit`}>
            <Settings className="mr-2 h-4 w-4" /> Edit Event
          </Link>
        </Button>
      </div>

      <div className="bg-card border rounded-2xl p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant={event.status === 'published' ? 'default' : 'secondary'}>{event.status}</Badge>
            <span className="text-sm font-medium text-muted-foreground">{event.type}</span>
          </div>
          <h1 className="text-2xl font-bold font-serif">{event.title}</h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-sm text-muted-foreground">
            <span>{format(new Date(event.date), 'MMM d, yyyy')}</span>
            <span>{event.time.substring(0, 5)}</span>
            <span>{event.location}</span>
          </div>
        </div>
        
        <div className="flex gap-6 border-t md:border-t-0 md:border-l pt-4 md:pt-0 md:pl-6">
          <div>
            <div className="text-sm text-muted-foreground font-medium">Capacity</div>
            <div className="text-2xl font-bold font-mono">
              <span className="text-primary">{event.registrationCount || 0}</span> / {event.capacity}
            </div>
          </div>
        </div>
      </div>

      <div className="flex space-x-1 border-b mb-8 overflow-x-auto hide-scrollbar">
        {tabs.map((tab) => {
          const isActive = location === tab.path;
          return (
            <Link key={tab.path} href={tab.path} className={cn(
              "flex items-center gap-2 px-4 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap",
              isActive 
                ? "border-primary text-primary" 
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}>
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div>
        {children}
      </div>
    </div>
  );
}