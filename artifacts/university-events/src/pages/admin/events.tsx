import { useState } from 'react';
import { useListEvents, useDeleteEvent, type Event } from '@workspace/api-client-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, MapPin, Clock, CalendarDays, Trash2, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AdminEvents() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { toast } = useToast();
  
  useState(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: events, isLoading, refetch } = useListEvents({ 
    search: debouncedSearch || undefined 
  }, {
    query: {
      queryKey: ['/api/events', { search: debouncedSearch }]
    }
  });

  const deleteMutation = useDeleteEvent();

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: 'Event deleted' });
        refetch();
      },
      onError: () => {
        toast({ title: 'Failed to delete event', variant: 'destructive' });
      }
    });
  };

  const filteredEvents = events?.filter((e) => {
    if (statusFilter === 'all') return true;
    return e.status === statusFilter;
  }) || [];

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-serif mb-1">System Events</h1>
        <p className="text-muted-foreground">Monitor and moderate all events across the university.</p>
      </div>

      <div className="bg-card border rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by title, organizer, or location..." 
            className="pl-9 h-11"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px] h-11">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredEvents.length > 0 ? (
        <div className="space-y-4">
          {filteredEvents.map((event: Event) => (
            <Card key={event.id} className="flex flex-col sm:flex-row overflow-hidden border-border transition-colors">
              <div className="p-4 bg-secondary/20 sm:w-32 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r">
                <div className="text-xs font-bold uppercase text-primary">{format(new Date(event.date), 'MMM')}</div>
                <div className="text-2xl font-black font-mono leading-none my-1">{format(new Date(event.date), 'd')}</div>
                <Badge variant="outline" className="mt-2 text-[10px] px-1.5 py-0 uppercase">
                  {event.status}
                </Badge>
              </div>
              
              <CardContent className="p-5 flex-1 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1">
                  <div className="flex gap-2 mb-1 text-xs font-medium text-muted-foreground">
                    <span>{event.type}</span> • <span>{event.field}</span>
                  </div>
                  <h3 className="font-bold text-lg leading-tight mb-2">
                    {event.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {event.time.substring(0, 5)}</span>
                    <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {event.location}</span>
                    <span className="flex items-center gap-1.5 font-medium text-foreground">
                      Organized by {event.organizerName || 'Unknown'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 sm:pl-4 sm:border-l">
                  <div className="text-center px-4">
                    <div className="text-2xl font-bold font-mono">{event.registrationCount || 0}</div>
                    <div className="text-xs text-muted-foreground uppercase">Regs</div>
                  </div>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0">
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this event?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the event
                          and remove all associated registrations and feedback.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          onClick={() => handleDelete(event.id)}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-card rounded-xl border border-dashed">
          <CalendarDays className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-bold">No events found</h3>
          <p className="text-muted-foreground mt-1 max-w-md mx-auto">
            Try adjusting your search criteria or filters.
          </p>
        </div>
      )}
    </div>
  );
}