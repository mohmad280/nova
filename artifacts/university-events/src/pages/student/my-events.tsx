import { useGetMyRegistrations, type RegistrationWithEvent } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from 'wouter';
import { CalendarDays, MapPin, Clock, ArrowRight, BookOpen, AlertCircle } from 'lucide-react';
import { format, isPast } from 'date-fns';

export default function StudentMyEvents() {
  const { data: registrations, isLoading } = useGetMyRegistrations();

  const registered = registrations?.filter((r: RegistrationWithEvent) => r.status === 'registered') || [];
  const waiting = registrations?.filter((r: RegistrationWithEvent) => r.status === 'waiting') || [];
  const past = registered.filter((r: RegistrationWithEvent) => isPast(new Date(r.event.date)));
  const upcoming = registered.filter((r: RegistrationWithEvent) => !isPast(new Date(r.event.date)));

  const EventList = ({ items, emptyMessage }: { items: RegistrationWithEvent[], emptyMessage: string }) => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          {[1, 2].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div className="text-center p-12 border border-dashed rounded-xl bg-card">
          <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-medium">{emptyMessage}</h3>
          <Button variant="link" className="mt-2 text-primary" asChild>
            <Link href="/student/events">Browse all events</Link>
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {items.map((reg) => (
          <Link key={reg.id} href={`/student/events/${reg.event.id}`}>
            <Card className="hover-elevate cursor-pointer border-border transition-colors hover:border-primary/40 overflow-hidden group">
              <div className="flex flex-col sm:flex-row">
                {/* Date Block */}
                <div className="bg-primary/5 sm:border-r border-b sm:border-b-0 p-4 sm:w-32 flex sm:flex-col items-center sm:justify-center gap-3 sm:gap-1 text-center shrink-0">
                  <div className="text-xs font-bold uppercase text-primary tracking-wider">{format(new Date(reg.event.date), 'MMM')}</div>
                  <div className="text-3xl font-black font-mono leading-none">{format(new Date(reg.event.date), 'd')}</div>
                  <div className="text-xs text-muted-foreground font-medium sm:mt-1 hidden sm:block">{format(new Date(reg.event.date), 'yyyy')}</div>
                </div>
                
                {/* Content Block */}
                <div className="p-5 flex-1 flex flex-col justify-center">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors pr-4">
                      {reg.event.title}
                    </h3>
                    {reg.status === 'waiting' && <Badge variant="secondary" className="bg-amber-100 text-amber-800 shrink-0">Waitlist</Badge>}
                    {reg.event.status === 'completed' && <Badge variant="secondary" className="shrink-0">Completed</Badge>}
                    {reg.event.status === 'cancelled' && <Badge variant="destructive" className="shrink-0">Cancelled</Badge>}
                  </div>
                  
                  <div className="text-sm text-muted-foreground line-clamp-1 mb-3">
                    {reg.event.type} • {reg.event.field}
                  </div>
                  
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground mt-auto">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span className="font-mono">{reg.event.time.substring(0, 5)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span>{reg.event.location}</span>
                    </div>
                  </div>
                </div>
                
                {/* Action Block */}
                <div className="hidden sm:flex items-center justify-center p-6 border-l bg-secondary/20">
                  <div className="h-10 w-10 rounded-full bg-background border flex items-center justify-center group-hover:bg-primary group-hover:border-primary group-hover:text-primary-foreground transition-all">
                    <ArrowRight className="h-5 w-5" />
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-serif mb-2">My Events</h1>
        <p className="text-muted-foreground text-lg">Manage your schedule and academic journey.</p>
      </div>

      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="grid w-full sm:w-auto grid-cols-3 mb-6 h-12 p-1">
          <TabsTrigger value="upcoming" className="text-sm">Upcoming</TabsTrigger>
          <TabsTrigger value="past" className="text-sm">Past Events</TabsTrigger>
          <TabsTrigger value="waitlist" className="text-sm flex items-center gap-2">
            Waitlist
            {waiting.length > 0 && <span className="bg-primary/20 text-primary px-1.5 py-0.5 rounded text-[10px] font-mono leading-none">{waiting.length}</span>}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="upcoming" className="mt-0">
          <EventList items={upcoming} emptyMessage="You don't have any upcoming events scheduled." />
        </TabsContent>
        
        <TabsContent value="past" className="mt-0">
          <EventList items={past} emptyMessage="You haven't attended any events yet." />
        </TabsContent>
        
        <TabsContent value="waitlist" className="mt-0">
          <div className="mb-4 bg-amber-50 text-amber-800 border border-amber-200 p-4 rounded-lg flex gap-3 text-sm">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <p>You are on the waitlist for these events. If a spot opens up, you will be automatically registered and notified.</p>
          </div>
          <EventList items={waiting} emptyMessage="You are not on any waitlists." />
        </TabsContent>
      </Tabs>
    </div>
  );
}