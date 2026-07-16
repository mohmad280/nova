import { useParams } from 'wouter';
import { useGetEventRegistrations, type RegistrationWithUser } from '@workspace/api-client-react';
import { OrganizerEventLayout } from './event-layout';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { Search, Download, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

export default function EventRegistrations() {
  const { id } = useParams();
  const eventId = parseInt(id || '0', 10);
  const [search, setSearch] = useState('');

  const { data: registrations, isLoading } = useGetEventRegistrations(eventId, {
    query: { enabled: !!eventId, queryKey: ['/api/events', eventId, 'registrations'] }
  });

  const filteredRegs = registrations?.filter((r: RegistrationWithUser) => 
    r.user.name.toLowerCase().includes(search.toLowerCase()) || 
    r.user.email.toLowerCase().includes(search.toLowerCase()) ||
    (r.user.major && r.user.major.toLowerCase().includes(search.toLowerCase()))
  ) || [];

  return (
    <OrganizerEventLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, email, or major..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Mail className="mr-2 h-4 w-4" /> Message All
            </Button>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" /> Export CSV
            </Button>
          </div>
        </div>

        <div className="border rounded-xl bg-card overflow-hidden">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Major</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Registered At</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-10 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                  </TableRow>
                ))
              ) : filteredRegs.length > 0 ? (
                filteredRegs.map((reg) => (
                  <TableRow key={reg.id}>
                    <TableCell>
                      <div className="font-medium text-foreground">{reg.user.name}</div>
                      <div className="text-xs text-muted-foreground font-mono">{reg.user.email}</div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {reg.user.major || '—'} 
                      {reg.user.year && ` (Yr ${reg.user.year})`}
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        reg.status === 'registered' ? 'default' : 
                        reg.status === 'waiting' ? 'secondary' : 'outline'
                      } className={reg.status === 'waiting' ? 'bg-amber-100 text-amber-800' : ''}>
                        {reg.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm font-mono">
                      {format(new Date(reg.registeredAt), 'MMM d, h:mm a')}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                    {search ? 'No registrations match your search.' : 'No one has registered for this event yet.'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </OrganizerEventLayout>
  );
}