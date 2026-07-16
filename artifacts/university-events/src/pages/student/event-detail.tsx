import { useLocation, useParams } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import { 
  useGetEvent, 
  useGetMyRegistrations,
  useCreateRegistration,
  useCancelRegistration,
  useGetCurrentUser,
} from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  CalendarDays, Clock, MapPin, Users, Target, 
  User as UserIcon, ArrowLeft, Star, Info, CheckCircle2
} from 'lucide-react';
import { format } from 'date-fns';

export default function StudentEventDetail() {
  const { id } = useParams<{ id: string }>();
  const eventId = parseInt(id, 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: user } = useGetCurrentUser();
  const { data: event, isLoading: eventLoading } = useGetEvent(eventId, { 
    query: { enabled: !!eventId, queryKey: ['/api/events', eventId] } 
  });
  
  // Use student's own registrations - no organizer role needed
  const { data: myRegistrations, isLoading: regsLoading } = useGetMyRegistrations({
    query: { queryKey: ['/api/registrations/my'] }
  });

  const registerMutation = useCreateRegistration();
  const cancelMutation = useCancelRegistration();

  // Find if current user is registered for THIS event
  const myRegistration = myRegistrations?.find(r => r.eventId === eventId);
  const isRegistered = !!myRegistration && myRegistration.status === 'registered';
  const isWaitlisted = !!myRegistration && myRegistration.status === 'waiting';
  
  const spotsLeft = event ? Math.max(0, event.capacity - (event.registrationCount || 0)) : 0;
  const isFull = spotsLeft === 0;

  const handleRegister = () => {
    registerMutation.mutate({ data: { eventId } }, {
      onSuccess: (res) => {
        toast({ 
          title: res.status === 'waiting' ? 'Added to waitlist' : 'Registration successful!',
          description: res.status === 'waiting' 
            ? 'The event is full. You will be notified if a spot opens.' 
            : 'You have secured your spot for this event.'
        });
        // Refresh both my registrations and the event (to update registrationCount)
        queryClient.invalidateQueries({ queryKey: ['/api/registrations/my'] });
        queryClient.invalidateQueries({ queryKey: ['/api/events', eventId] });
        queryClient.invalidateQueries({ queryKey: ['/api/analytics/student'] });
        queryClient.invalidateQueries({ queryKey: ['/api/notifications/my'] });
      },
      onError: (err: any) => {
        toast({
          title: 'Registration failed',
          description: err?.data?.error || 'Something went wrong.',
          variant: 'destructive'
        });
      }
    });
  };

  const handleCancel = () => {
    if (!myRegistration) return;
    
    cancelMutation.mutate({ id: myRegistration.id }, {
      onSuccess: () => {
        toast({ title: 'Registration cancelled.' });
        queryClient.invalidateQueries({ queryKey: ['/api/registrations/my'] });
        queryClient.invalidateQueries({ queryKey: ['/api/events', eventId] });
        queryClient.invalidateQueries({ queryKey: ['/api/analytics/student'] });
      },
      onError: () => {
        toast({ title: 'Cancellation failed', variant: 'destructive' });
      }
    });
  };

  if (eventLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Button variant="ghost" disabled className="px-0"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
        <Skeleton className="h-64 w-full rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto text-center py-24">
        <h2 className="text-2xl font-bold">Event not found</h2>
        <Button variant="link" onClick={() => setLocation('/student/events')}>Return to events</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in fade-in duration-300">
      <Button variant="ghost" onClick={() => setLocation('/student/events')} className="px-0 mb-6 text-muted-foreground hover:text-foreground">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Discover
      </Button>

      {/* Header Banner */}
      <div className="bg-primary/5 border rounded-2xl p-6 sm:p-10 mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        <div className="relative z-10 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
          <div className="space-y-4 max-w-2xl">
            <div className="flex flex-wrap gap-2">
              <Badge variant="default" className="bg-primary hover:bg-primary/90">{event.type}</Badge>
              <Badge variant="outline" className="bg-background/50 backdrop-blur-sm">{event.field}</Badge>
              {event.level && <Badge variant="secondary">{event.level}</Badge>}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-serif leading-tight">{event.title}</h1>
            <div className="flex items-center gap-2 text-muted-foreground">
              <UserIcon className="h-4 w-4" />
              <span>Organized by <span className="font-semibold text-foreground">{event.organizerName || 'University'}</span></span>
            </div>
          </div>
          
          <div className="bg-background/80 backdrop-blur-md border rounded-xl p-4 text-center min-w-32 shadow-sm shrink-0">
            <div className="text-sm font-bold uppercase text-primary">{format(new Date(event.date), 'MMMM')}</div>
            <div className="text-4xl font-black font-mono">{format(new Date(event.date), 'dd')}</div>
            <div className="text-xs text-muted-foreground mt-1 font-medium">{format(new Date(event.date), 'yyyy')}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="text-xl font-bold mb-4 font-serif">About this event</h2>
            <div className="prose prose-slate max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {event.description}
            </div>
          </section>

          {(event.prerequisites || event.benefits || event.targetAudience) && <Separator />}

          {event.targetAudience && (
            <section>
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" /> Target Audience
              </h3>
              <p className="text-muted-foreground bg-secondary/30 p-4 rounded-lg border border-border/50">
                {event.targetAudience}
              </p>
            </section>
          )}

          {event.prerequisites && (
            <section>
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" /> Prerequisites
              </h3>
              <p className="text-muted-foreground bg-secondary/30 p-4 rounded-lg border border-border/50">
                {event.prerequisites}
              </p>
            </section>
          )}

          {event.benefits && (
            <section>
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" /> What you'll gain
              </h3>
              <p className="text-muted-foreground bg-secondary/30 p-4 rounded-lg border border-border/50">
                {event.benefits}
              </p>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="border-primary/20 shadow-md">
            <CardContent className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Date & Time</div>
                    <div className="text-sm text-muted-foreground">
                      {format(new Date(event.date), 'EEEE, MMMM d, yyyy')} <br />
                      {event.time.substring(0, 5)}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Location</div>
                    <div className="text-sm text-muted-foreground">{event.location}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Availability</div>
                    <div className="text-sm text-muted-foreground">
                      {event.registrationCount || 0} / {event.capacity} registered
                      {spotsLeft <= 5 && spotsLeft > 0 && <span className="text-amber-600 block font-medium mt-0.5">Only {spotsLeft} spots left!</span>}
                      {isFull && !isRegistered && !isWaitlisted && <span className="text-destructive block font-medium mt-0.5">Waitlist open</span>}
                    </div>
                  </div>
                </div>

                {event.averageRating && event.averageRating > 0 && (
                  <div className="flex items-start gap-3">
                    <Star className="h-5 w-5 text-amber-500 fill-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold">Rating</div>
                      <div className="text-sm text-muted-foreground font-mono">{event.averageRating.toFixed(1)} / 5.0</div>
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              <div className="pt-2">
                {regsLoading ? (
                  <Skeleton className="h-11 w-full" />
                ) : isRegistered ? (
                  <div className="space-y-3">
                    <div className="bg-primary/10 text-primary border border-primary/20 rounded-lg p-3 text-center text-sm font-semibold flex items-center justify-center gap-2">
                      <CheckCircle2 className="h-4 w-4" /> You are registered
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      onClick={handleCancel}
                      disabled={cancelMutation.isPending}
                    >
                      {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Registration'}
                    </Button>
                  </div>
                ) : isWaitlisted ? (
                  <div className="space-y-3">
                    <div className="bg-amber-100 text-amber-800 border border-amber-200 rounded-lg p-3 text-center text-sm font-semibold flex items-center justify-center gap-2">
                      <Clock className="h-4 w-4" /> On the waitlist
                    </div>
                    <Button 
                      variant="outline" 
                      className="w-full text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      onClick={handleCancel}
                      disabled={cancelMutation.isPending}
                    >
                      {cancelMutation.isPending ? 'Leaving waitlist...' : 'Leave Waitlist'}
                    </Button>
                  </div>
                ) : event.status === 'completed' ? (
                  <Button disabled className="w-full" variant="secondary">Event Completed</Button>
                ) : event.status === 'cancelled' ? (
                  <Button disabled className="w-full" variant="destructive">Event Cancelled</Button>
                ) : (
                  <Button 
                    className="w-full h-12 text-base font-bold shadow-md" 
                    onClick={handleRegister}
                    disabled={registerMutation.isPending}
                  >
                    {registerMutation.isPending 
                      ? 'Registering...' 
                      : isFull ? 'Join Waitlist' : 'Register Now'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
