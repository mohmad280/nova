import { useState } from 'react';
import { useParams } from 'wouter';
import { useGetAttendanceReport, useCheckInAttendance, useGetEventRegistrations } from '@workspace/api-client-react';
import { OrganizerEventLayout } from './event-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Users, UserCheck, QrCode, Search, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

export default function EventAttendance() {
  const { id } = useParams();
  const eventId = parseInt(id || '0', 10);
  const { toast } = useToast();
  const [search, setSearch] = useState('');

  const { data: report, isLoading: reportLoading, refetch: refetchReport } = useGetAttendanceReport(eventId, {
    query: { enabled: !!eventId, queryKey: ['/api/events', eventId, 'attendance'] }
  });

  const { data: registrations, isLoading: regsLoading } = useGetEventRegistrations(eventId, {
    query: { enabled: !!eventId, queryKey: ['/api/events', eventId, 'registrations'] }
  });

  const checkInMutation = useCheckInAttendance();

  const handleCheckIn = (userId: number) => {
    checkInMutation.mutate({ eventId, data: { userId, method: 'manual' } }, {
      onSuccess: () => {
        toast({ title: 'Checked in successfully' });
        refetchReport();
      },
      onError: () => {
        toast({ title: 'Check-in failed', variant: 'destructive' });
      }
    });
  };

  const isCheckedIn = (userId: number) => {
    return report?.attendees.some(a => a.userId === userId);
  };

  const registeredOnly = registrations?.filter(r => r.status === 'registered') || [];
  const filteredRegs = registeredOnly.filter(r => 
    r.user.name.toLowerCase().includes(search.toLowerCase()) || 
    r.user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <OrganizerEventLayout>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground uppercase tracking-wider flex items-center justify-between">
              Registered <Users className="h-4 w-4" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reportLoading ? <Skeleton className="h-10 w-16" /> : (
              <div className="text-3xl font-bold font-mono">{report?.totalRegistered || 0}</div>
            )}
          </CardContent>
        </Card>
        
        <Card className="border-primary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-primary uppercase tracking-wider font-semibold flex items-center justify-between">
              Checked In <UserCheck className="h-4 w-4" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reportLoading ? <Skeleton className="h-10 w-16" /> : (
              <div className="text-3xl font-bold font-mono text-primary">{report?.totalAttended || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground uppercase tracking-wider flex items-center justify-between">
              Turnout Rate <Users className="h-4 w-4" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reportLoading ? <Skeleton className="h-10 w-16" /> : (
              <div className="text-3xl font-bold font-mono">{Math.round(report?.attendanceRate || 0)}%</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">Manual Check-in</h3>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search students..." 
                className="pl-9 bg-card"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-card border rounded-xl overflow-hidden divide-y">
            {regsLoading || reportLoading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="p-4 flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-48" />
                  </div>
                  <Skeleton className="h-9 w-24" />
                </div>
              ))
            ) : filteredRegs.length > 0 ? (
              filteredRegs.map((reg) => {
                const attended = isCheckedIn(reg.userId);
                const attendanceRecord = report?.attendees.find(a => a.userId === reg.userId);
                
                return (
                  <div key={reg.id} className="p-4 flex items-center justify-between hover:bg-secondary/20 transition-colors">
                    <div>
                      <div className="font-semibold">{reg.user.name}</div>
                      <div className="text-sm text-muted-foreground font-mono">{reg.user.email}</div>
                    </div>
                    <div>
                      {attended ? (
                        <div className="flex items-center gap-2 text-primary text-sm font-medium">
                          <CheckCircle2 className="h-5 w-5" /> 
                          <span className="hidden sm:inline">In at {format(new Date(attendanceRecord!.checkedInAt), 'h:mm a')}</span>
                        </div>
                      ) : (
                        <Button 
                          size="sm" 
                          onClick={() => handleCheckIn(reg.userId)}
                          disabled={checkInMutation.isPending}
                        >
                          Check In
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                {search ? 'No registered students match your search.' : 'No one is registered for this event.'}
              </div>
            )}
          </div>
        </div>

        <div>
          <Card className="bg-primary text-primary-foreground border-none overflow-hidden sticky top-6">
            <CardHeader className="bg-primary-foreground/10 pb-4">
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" /> Kiosk Mode
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6 text-center">
              <div className="bg-white p-4 rounded-xl aspect-square w-full max-w-[200px] mx-auto flex items-center justify-center">
                {/* Fake QR code visualization */}
                <div className="w-full h-full border-4 border-black border-dashed flex items-center justify-center">
                  <div className="font-mono text-black font-bold opacity-30 text-xl rotate-45">SCAN ME</div>
                </div>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-primary-foreground/90">Self-Service Check-in</p>
                <p className="text-sm text-primary-foreground/70">
                  Open this page on a tablet and let students scan to check in automatically.
                </p>
              </div>
              <Button variant="secondary" className="w-full font-bold">Open Fullscreen Kiosk</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </OrganizerEventLayout>
  );
}