import { useEffect } from 'react';
import { Link } from 'wouter';
import { 
  useGetStudentAnalytics, 
  useGetRecommendedEvents,
  useGetMyNotifications,
  useMarkNotificationRead,
  type RecommendedEvent,
  type RegistrationWithEvent
} from '@workspace/api-client-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CalendarDays, MapPin, Clock, ArrowRight, TrendingUp, BookOpen, Star, Bell, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

export default function StudentDashboard() {
  const { data: analytics, isLoading: analyticsLoading } = useGetStudentAnalytics();
  const { data: recommendedEvents, isLoading: recommendedLoading } = useGetRecommendedEvents();
  const { data: notifications, isLoading: notificationsLoading, refetch: refetchNotifications } = useGetMyNotifications();
  const markReadMutation = useMarkNotificationRead();

  const handleMarkRead = (id: number) => {
    markReadMutation.mutate({ id }, {
      onSuccess: () => refetchNotifications()
    });
  };

  const unreadNotifications = notifications?.filter(n => !n.read) || [];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-serif">Welcome back.</h1>
          <p className="text-muted-foreground mt-1 text-lg">Here's your academic event overview.</p>
        </div>
        <Button asChild>
          <Link href="/student/events">
            Find New Events <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary text-primary-foreground border-primary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary-foreground/80 uppercase tracking-wider">Attendance Rate</CardTitle>
          </CardHeader>
          <CardContent>
            {analyticsLoading ? (
              <Skeleton className="h-10 w-24 bg-primary-foreground/20" />
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold font-mono">{Math.round(analytics?.attendanceRate || 0)}%</span>
                <span className="text-sm text-primary-foreground/80 font-medium flex items-center">
                  <TrendingUp className="h-4 w-4 mr-1" /> excellent
                </span>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Registered</CardTitle>
          </CardHeader>
          <CardContent>
            {analyticsLoading ? (
              <Skeleton className="h-10 w-16" />
            ) : (
              <div className="text-4xl font-bold font-mono">{analytics?.totalRegistered || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Attended</CardTitle>
          </CardHeader>
          <CardContent>
            {analyticsLoading ? (
              <Skeleton className="h-10 w-16" />
            ) : (
              <div className="text-4xl font-bold font-mono text-primary">{analytics?.totalAttended || 0}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Recommendations & Upcoming */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* AI Recommended Events */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Star className="h-5 w-5 text-amber-500 fill-amber-500" /> 
                Recommended for You
              </h2>
              <Badge variant="outline" className="font-mono text-xs">AI Match</Badge>
            </div>
            
            {recommendedLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Skeleton className="h-48 rounded-xl" />
                <Skeleton className="h-48 rounded-xl" />
              </div>
            ) : recommendedEvents && recommendedEvents.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recommendedEvents.slice(0, 4).map((rec: RecommendedEvent) => (
                  <Card key={rec.event.id} className="hover-elevate cursor-pointer border-border/60 transition-colors hover:border-primary/30 flex flex-col h-full">
                    <Link href={`/student/events/${rec.event.id}`} className="flex-1 flex flex-col p-5">
                      <div className="flex justify-between items-start mb-3">
                        <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20">{rec.event.type}</Badge>
                        <div className="flex items-center gap-1 text-sm font-mono text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                          {Math.round(rec.matchScore)}% match
                        </div>
                      </div>
                      <h3 className="font-bold text-lg mb-2 line-clamp-2">{rec.event.title}</h3>
                      <div className="space-y-2 mt-auto pt-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="h-4 w-4 shrink-0" />
                          <span>{format(new Date(rec.event.date), 'MMM d, yyyy')} • {rec.event.time.substring(0, 5)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0" />
                          <span className="truncate">{rec.event.location}</span>
                        </div>
                      </div>
                    </Link>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-secondary/30 border-dashed">
                <CardContent className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
                  <BookOpen className="h-12 w-12 mb-4 text-muted-foreground/50" />
                  <p className="font-medium text-foreground">Update your profile for better matches</p>
                  <p className="text-sm mt-1 max-w-sm">We need more information about your interests and major to recommend events.</p>
                  <Button variant="outline" className="mt-4" asChild>
                    <Link href="/student/profile">Update Profile</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </section>

          {/* Upcoming Registered Events */}
          <section>
            <h2 className="text-xl font-bold mb-4">Upcoming Schedule</h2>
            {analyticsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-20 rounded-lg" />
                <Skeleton className="h-20 rounded-lg" />
              </div>
            ) : analytics?.recentActivity && analytics.recentActivity.filter(a => a.status === 'registered' && new Date(a.event.date) >= new Date()).length > 0 ? (
              <div className="space-y-3">
                {analytics.recentActivity
                  .filter(a => a.status === 'registered' && new Date(a.event.date) >= new Date())
                  .slice(0, 3)
                  .map((reg: RegistrationWithEvent) => (
                    <Link key={reg.id} href={`/student/events/${reg.event.id}`}>
                      <div className="flex items-center gap-4 p-4 rounded-xl border border-border hover:border-primary/30 hover:bg-secondary/50 transition-colors group">
                        <div className="bg-primary/10 text-primary p-3 rounded-lg text-center min-w-16">
                          <div className="text-xs font-bold uppercase">{format(new Date(reg.event.date), 'MMM')}</div>
                          <div className="text-xl font-black font-mono">{format(new Date(reg.event.date), 'd')}</div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors truncate">{reg.event.title}</h4>
                          <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {reg.event.time.substring(0, 5)}</span>
                            <span className="flex items-center gap-1 truncate"><MapPin className="h-3 w-3" /> {reg.event.location}</span>
                          </div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors hidden sm:block" />
                      </div>
                    </Link>
                ))}
              </div>
            ) : (
              <div className="text-center p-8 border rounded-xl bg-card text-muted-foreground">
                <p>No upcoming events on your schedule.</p>
                <Button variant="link" className="mt-2 text-primary" asChild>
                  <Link href="/student/events">Browse events</Link>
                </Button>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Notifications & Top Fields */}
        <div className="space-y-8">
          
          {/* Notifications */}
          <Card className="h-fit">
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="h-4 w-4" /> Notifications
                </CardTitle>
                {unreadNotifications.length > 0 && (
                  <Badge variant="destructive" className="rounded-full px-1.5 min-w-5 h-5 flex items-center justify-center font-mono">
                    {unreadNotifications.length}
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {notificationsLoading ? (
                <div className="p-4 space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : notifications && notifications.length > 0 ? (
                <div className="divide-y max-h-[400px] overflow-y-auto">
                  {notifications.slice(0, 5).map(notification => (
                    <div key={notification.id} className={`p-4 flex gap-3 ${!notification.read ? 'bg-primary/5' : ''}`}>
                      <div className="mt-0.5 text-primary shrink-0">
                        {!notification.read ? <div className="h-2 w-2 mt-1.5 rounded-full bg-primary" /> : <CheckCircle2 className="h-4 w-4 text-muted-foreground" />}
                      </div>
                      <div className="flex-1">
                        <p className={`text-sm ${!notification.read ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>
                          {notification.message}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1 font-mono">
                          {format(new Date(notification.createdAt), 'MMM d, h:mm a')}
                        </p>
                        {!notification.read && (
                          <button 
                            onClick={() => handleMarkRead(notification.id)}
                            className="text-xs text-primary font-medium mt-2 hover:underline"
                          >
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  All caught up! No new notifications.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Fields */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Your Learning Focus</CardTitle>
              <CardDescription>Based on your attended events</CardDescription>
            </CardHeader>
            <CardContent>
              {analyticsLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ) : analytics?.topFields && analytics.topFields.length > 0 ? (
                <div className="space-y-4">
                  {analytics.topFields.map((field, index) => {
                    // Calculate percentage relative to the max value to use for width
                    const maxCount = Math.max(...analytics.topFields.map(f => f.count));
                    const widthPercent = `${(field.count / maxCount) * 100}%`;
                    
                    return (
                      <div key={field.field} className="space-y-1.5">
                        <div className="flex justify-between text-sm">
                          <span className="font-medium">{field.field}</span>
                          <span className="text-muted-foreground font-mono">{field.count}</span>
                        </div>
                        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
                            style={{ width: widthPercent }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">Attend events to build your learning profile.</p>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}