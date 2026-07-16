import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { useListEvents, type Event } from '@workspace/api-client-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, MapPin, Clock, Filter, X } from 'lucide-react';
import { format } from 'date-fns';

export default function StudentEvents() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [field, setField] = useState<string>('all');
  const [type, setType] = useState<string>('all');
  const [level, setLevel] = useState<string>('all');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data: events, isLoading } = useListEvents({
    search: debouncedSearch || undefined,
    field: field !== 'all' ? field : undefined,
    type: type !== 'all' ? type : undefined,
    level: level !== 'all' ? level : undefined,
  }, {
    query: {
      queryKey: ['/api/events', { search: debouncedSearch, field, type, level }]
    }
  });

  const clearFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setField('all');
    setType('all');
    setLevel('all');
  };

  const hasActiveFilters = search || field !== 'all' || type !== 'all' || level !== 'all';

  const EVENT_TYPES = ['Workshop', 'Seminar', 'Hackathon', 'Conference', 'Guest Lecture', 'Career Fair', 'Competition', 'Networking'];
  const FIELDS = ['Computer Science', 'Engineering', 'Business', 'Design', 'Science', 'Arts', 'Technology', 'Career', 'Cybersecurity', 'Data Science', 'Professional Development'];
  const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-serif mb-2">Discover Events</h1>
        <p className="text-muted-foreground text-lg">Find opportunities to learn, network, and grow.</p>
      </div>

      {/* Filters Bar */}
      <div className="bg-card border rounded-xl p-4 shadow-sm flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search events by title or topic..." 
            className="pl-9 h-11"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 lg:pb-0 hide-scrollbar">
          <Select value={field} onValueChange={setField}>
            <SelectTrigger className="w-[160px] h-11 shrink-0">
              <SelectValue placeholder="Field" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Fields</SelectItem>
              {FIELDS.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-[160px] h-11 shrink-0">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {EVENT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="w-[140px] h-11 shrink-0">
              <SelectValue placeholder="Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              {LEVELS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button variant="ghost" className="h-11 shrink-0 text-muted-foreground" onClick={clearFilters}>
              <X className="h-4 w-4 mr-2" /> Clear
            </Button>
          )}
        </div>
      </div>

      {/* Events Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-32 w-full rounded-none" />
              <CardContent className="p-5 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <div className="flex gap-2 pt-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : events && events.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event: Event) => (
            <Link key={event.id} href={`/student/events/${event.id}`}>
              <Card className="h-full flex flex-col hover-elevate cursor-pointer border-border transition-all hover:border-primary/40 group overflow-hidden">
                {/* Visual Header */}
                <div className="h-24 bg-gradient-to-br from-primary/10 to-primary/5 flex items-center px-5 border-b border-border/50">
                  <div className="bg-background border rounded-lg p-2 text-center min-w-14 shadow-sm group-hover:-translate-y-1 transition-transform">
                    <div className="text-xs font-bold uppercase text-primary leading-none">{format(new Date(event.date), 'MMM')}</div>
                    <div className="text-xl font-black font-mono leading-none mt-1">{format(new Date(event.date), 'd')}</div>
                  </div>
                </div>
                
                <CardContent className="p-5 flex-1 flex flex-col">
                  <div className="flex gap-2 mb-3 flex-wrap">
                    <Badge variant="secondary" className="bg-secondary text-secondary-foreground font-medium">{event.type}</Badge>
                    <Badge variant="outline" className="text-muted-foreground">{event.field}</Badge>
                  </div>
                  
                  <h3 className="font-bold text-lg leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {event.title}
                  </h3>
                  
                  <div className="space-y-2 mt-auto pt-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0" />
                      <span>{event.time.substring(0, 5)} — {event.capacity} capacity</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span className="truncate">{event.location}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-card rounded-xl border border-dashed">
          <Filter className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-bold">No events found</h3>
          <p className="text-muted-foreground mt-1 max-w-md mx-auto">
            We couldn't find any events matching your current filters. Try adjusting your search or clearing filters.
          </p>
          {hasActiveFilters && (
            <Button onClick={clearFilters} className="mt-6" variant="outline">
              Clear all filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
