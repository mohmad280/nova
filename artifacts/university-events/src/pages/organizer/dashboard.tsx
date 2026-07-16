import { Link } from 'wouter';
import { useGetOrganizerAnalytics } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  CalendarDays, Users, TrendingUp, Star, Plus, 
  ArrowRight, Activity, CalendarClock
} from 'lucide-react';
import { format } from 'date-fns';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

export default function OrganizerDashboard() {
  const { data: analytics, isLoading } = useGetOrganizerAnalytics();

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-serif">Organizer Overview</h1>
          <p className="text-muted-foreground mt-1 text-lg">Manage your events and track engagement.</p>
        </div>
        <Button asChild>
          <Link href="/organizer/events/new">
            <Plus className="mr-2 h-4 w-4" /> Create Event
          </Link>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center justify-between">
              Total Events <CalendarDays className="h-4 w-4 text-muted-foreground/50" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-10 w-16" /> : (
              <div className="text-4xl font-bold font-mono">{analytics?.totalEvents || 0}</div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center justify-between">
              Registrations <Users className="h-4 w-4 text-muted-foreground/50" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-10 w-16" /> : (
              <div className="text-4xl font-bold font-mono text-primary">{analytics?.totalRegistrations || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center justify-between">
              Avg. Attendance <TrendingUp className="h-4 w-4 text-muted-foreground/50" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-10 w-24" /> : (
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold font-mono">{Math.round(analytics?.averageAttendanceRate || 0)}%</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center justify-between">
              Avg. Rating <Star className="h-4 w-4 text-muted-foreground/50" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-10 w-16" /> : (
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold font-mono text-amber-500">{(analytics?.averageRating || 0).toFixed(1)}</span>
                <span className="text-sm text-muted-foreground font-medium">/ 5.0</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Area */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Events by Status</CardTitle>
              <CardDescription>Breakdown of your event portfolio</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-[300px] w-full" />
              ) : analytics?.eventsByStatus && analytics.eventsByStatus.length > 0 ? (
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.eventsByStatus} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="status" tick={{ fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} className="capitalize" />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                      <Tooltip 
                        cursor={{ fill: 'hsl(var(--secondary))' }}
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                      />
                      <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={60} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground border-dashed border-2 rounded-xl">
                  No data available yet
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="hover-elevate cursor-pointer border-border hover:border-primary/50 transition-colors group">
              <Link href="/organizer/ai-planner">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="bg-primary/10 text-primary p-3 rounded-xl group-hover:scale-110 transition-transform">
                    <Activity className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold">AI Event Planner</h3>
                    <p className="text-sm text-muted-foreground">Generate timelines & activities</p>
                  </div>
                </CardContent>
              </Link>
            </Card>
            
            <Card className="hover-elevate cursor-pointer border-border hover:border-primary/50 transition-colors group">
              <Link href="/organizer/notifications">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="bg-primary/10 text-primary p-3 rounded-xl group-hover:scale-110 transition-transform">
                    <CalendarClock className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold">Send Announcements</h3>
                    <p className="text-sm text-muted-foreground">Notify event registrants</p>
                  </div>
                </CardContent>
              </Link>
            </Card>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div className="space-y-1">
                <CardTitle className="text-lg">Recent Events</CardTitle>
                <CardDescription>Your latest organized events</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild className="hidden sm:flex">
                <Link href="/organizer/events">View All</Link>
              </Button>
            </CardHeader>
            <CardContent className="px-0">
              {isLoading ? (
                <div className="space-y-4 px-6">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : analytics?.recentEvents && analytics.recentEvents.length > 0 ? (
                <div className="divide-y border-t border-b">
                  {analytics.recentEvents.slice(0, 5).map(event => (
                    <Link key={event.id} href={`/organizer/events/${event.id}/registrations`} className="flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors group block">
                      <div className="bg-secondary text-secondary-foreground p-2 rounded-md text-center min-w-12 shrink-0">
                        <div className="text-[10px] font-bold uppercase">{format(new Date(event.date), 'MMM')}</div>
                        <div className="text-lg font-black font-mono leading-none">{format(new Date(event.date), 'd')}</div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">{event.title}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">{event.status}</Badge>
                          <span className="text-xs text-muted-foreground">{event.registrationCount}/{event.capacity} registered</span>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 group-hover:text-primary transition-all -translate-x-2 group-hover:translate-x-0" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  You haven't created any events yet.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}