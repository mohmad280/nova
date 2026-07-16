import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { useListEvents, useGetCurrentUser, type Event } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CalendarDays, MapPin, Clock, Plus, Search, Filter, Settings2, Users, FileText } from 'lucide-react';
import { format } from 'date-fns';

export default function OrganizerEvents() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: user } = useGetCurrentUser();
  const { data: events, isLoading } = useListEvents({ search: debouncedSearch || undefined }, {
    query: { queryKey: ['/api/events', { search: debouncedSearch }] }
  });

  // Filter events by the current organizer (all statuses, not just published)
  const myEvents = events?.filter(e => e.organizerId === user?.id) || [];

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-serif mb-1">Manage Events</h1>
          <p className="text-muted-foreground">Create, edit, and monitor your events.</p>
        </div>
        <Button asChild>
          <Link href="/organizer/events/new">
            <Plus className="mr-2 h-4 w-4" /> Create Event
          </Link>
        </Button>
      </div>

      <div className="bg-card border rounded-xl p-2 shadow-sm flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search your events..." 
            className="pl-9 border-0 bg-transparent shadow-none focus-visible:ring-0"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-px bg-border mx-2 hidden sm:block"></div>
        <Button variant="ghost" className="text-muted-foreground sm:w-auto w-full justify-start">
          <Filter className="h-4 w-4 mr-2" /> Filter Status
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-64 w-full rounded-xl" />
          ))}
        </div>
      ) : myEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myEvents.map((event: Event) => (
            <Card key={event.id} className="flex flex-col overflow-hidden border-border hover:border-primary/30 transition-colors group">
              <div className="p-5 border-b flex items-start justify-between bg-secondary/10">
                <div className="flex flex-col">
                  <Badge variant={
                    event.status === 'published' ? 'default' : 
                    event.status === 'draft' ? 'secondary' : 
                    event.status === 'completed' ? 'outline' : 'destructive'
                  } className="w-fit mb-2">
                    {event.status}
                  </Badge>
                  <h3 className="font-bold text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors" title={event.title}>
                    {event.title}
                  </h3>
                  <div className="text-sm text-muted-foreground mt-1">{event.type}</div>
                </div>
              </div>
              
              <CardContent className="p-5 flex-1 flex flex-col gap-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarDays className="h-4 w-4 shrink-0 text-primary/70" />
                  <span>{format(new Date(event.date), 'MMM d, yyyy')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 shrink-0 text-primary/70" />
                  <span>{event.time.substring(0, 5)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0 text-primary/70" />
                  <span className="truncate">{event.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-primary">
                  <Users className="h-4 w-4 shrink-0" />
                  <span>{event.registrationCount || 0} / {event.capacity} registered</span>
                </div>
                
                <div className="mt-auto pt-4 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 bg-secondary/50" asChild>
                    <Link href={`/organizer/events/${event.id}/edit`}>
                      <Settings2 className="h-4 w-4 mr-2" /> Edit
                    </Link>
                  </Button>
                  <Button variant="secondary" size="sm" className="flex-1 bg-primary/10 text-primary hover:bg-primary/20" asChild>
                    <Link href={`/organizer/events/${event.id}/registrations`}>
                      <Users className="h-4 w-4 mr-2" /> Manage
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-card rounded-xl border border-dashed">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-bold">No events found</h3>
          <p className="text-muted-foreground mt-1 max-w-md mx-auto">
            {search ? 'No events match your search query.' : "You haven't created any events yet."}
          </p>
          {!search && (
            <Button asChild className="mt-6">
              <Link href="/organizer/events/new">Create your first event</Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
