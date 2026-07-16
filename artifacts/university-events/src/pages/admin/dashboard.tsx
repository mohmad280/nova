import { Link } from 'wouter';
import { useGetAdminAnalytics } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  CalendarDays, Users, TrendingUp, ShieldCheck, UserCheck, Activity, BarChart3,
  Star
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts';

export default function AdminDashboard() {
  const { data: analytics, isLoading } = useGetAdminAnalytics();

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground font-serif">University Oversight</h1>
          <p className="text-muted-foreground mt-1 text-lg">System-wide metrics and engagement tracking.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/users">Manage Users</Link>
          </Button>
          <Button asChild>
            <Link href="/admin/events">All Events</Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="bg-primary text-primary-foreground border-primary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary-foreground/80 uppercase tracking-wider flex items-center justify-between">
              Total Students <Users className="h-4 w-4" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-10 w-24 bg-primary-foreground/20" /> : (
              <div className="text-4xl font-bold font-mono">{analytics?.totalStudents || 0}</div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center justify-between">
              Organizers <ShieldCheck className="h-4 w-4 text-muted-foreground/50" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-10 w-16" /> : (
              <div className="text-4xl font-bold font-mono">{analytics?.totalOrganizers || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center justify-between">
              Total Events <CalendarDays className="h-4 w-4 text-muted-foreground/50" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-10 w-24" /> : (
              <div className="text-4xl font-bold font-mono text-primary">{analytics?.totalEvents || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center justify-between">
              System Attendance <UserCheck className="h-4 w-4 text-muted-foreground/50" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-10 w-16" /> : (
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold font-mono">{Math.round(analytics?.overallAttendanceRate || 0)}%</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Activity */}
        <Card className="col-span-1 border-border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" /> Activity Trends
            </CardTitle>
            <CardDescription>System-wide registrations over time</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : analytics?.monthlyActivity && analytics.monthlyActivity.length > 0 ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.monthlyActivity} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Line type="monotone" dataKey="registrations" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, fill: 'hsl(var(--primary))' }} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="events" stroke="hsl(var(--chart-2))" strokeWidth={3} dot={{ r: 4, fill: 'hsl(var(--chart-2))' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground border-dashed border-2 rounded-xl">
                Insufficient data for trends
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Fields */}
        <Card className="col-span-1 border-border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" /> Popular Disciplines
            </CardTitle>
            <CardDescription>Most attended event fields</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : analytics?.topFields && analytics.topFields.length > 0 ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.topFields} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="field" tick={{ fill: 'hsl(var(--foreground))', fontWeight: 500 }} axisLine={false} tickLine={false} width={100} />
                    <Tooltip 
                      cursor={{ fill: 'hsl(var(--secondary))' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Bar dataKey="count" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground border-dashed border-2 rounded-xl">
                No fields data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Organizers */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div className="space-y-1">
              <CardTitle className="text-lg">Top Organizers</CardTitle>
              <CardDescription>Organizations driving the highest engagement</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-0">
            {isLoading ? (
              <div className="space-y-4 px-6">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : analytics?.topOrganizers && analytics.topOrganizers.length > 0 ? (
              <div className="divide-y border-t border-b overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-secondary/50 text-muted-foreground uppercase text-xs">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Organizer Name</th>
                      <th className="px-6 py-3 font-semibold text-center">Events Hosted</th>
                      <th className="px-6 py-3 font-semibold text-right">Avg Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {analytics.topOrganizers.map((org, idx) => (
                      <tr key={idx} className="hover:bg-secondary/20 transition-colors">
                        <td className="px-6 py-4 font-medium flex items-center gap-3">
                          <div className="h-8 w-8 rounded bg-primary/10 text-primary flex items-center justify-center font-bold">
                            {org.organizerName.charAt(0)}
                          </div>
                          {org.organizerName}
                        </td>
                        <td className="px-6 py-4 text-center font-mono">{org.eventCount}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1 font-mono">
                            {org.averageRating.toFixed(1)} <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground text-sm">
                No active organizers found in the system.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}