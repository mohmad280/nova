import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, Search, Users, ShieldAlert, ShieldCheck, User as UserIcon } from 'lucide-react';
import { Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { customFetch } from '@workspace/api-client-react';
import { format } from 'date-fns';

interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: 'student' | 'organizer' | 'admin';
  major: string | null;
  year: number | null;
  interests: string | null;
  skills: string | null;
  careerGoals: string | null;
  organizationName: string | null;
  contactInfo: string | null;
  eventTypes: string | null;
  createdAt: string;
}

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'organizer' | 'admin'>('all');

  const { data: users, isLoading } = useQuery<AdminUser[]>({
    queryKey: ['/api/users'],
    queryFn: () => customFetch<AdminUser[]>('/api/users'),
  });

  const filtered = (users ?? []).filter(u => {
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    const matchSearch = !search || 
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.major ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (u.organizationName ?? '').toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const counts = {
    all: users?.length ?? 0,
    student: users?.filter(u => u.role === 'student').length ?? 0,
    organizer: users?.filter(u => u.role === 'organizer').length ?? 0,
    admin: users?.filter(u => u.role === 'admin').length ?? 0,
  };

  const roleIcon = (role: string) => {
    if (role === 'admin') return <ShieldCheck className="h-3.5 w-3.5" />;
    if (role === 'organizer') return <ShieldAlert className="h-3.5 w-3.5" />;
    return <UserIcon className="h-3.5 w-3.5" />;
  };

  const roleBadgeVariant = (role: string) => {
    if (role === 'admin') return 'default';
    if (role === 'organizer') return 'secondary';
    return 'outline';
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div>
        <Button variant="ghost" asChild className="px-0 text-muted-foreground hover:text-foreground mb-4">
          <Link href="/admin/dashboard"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard</Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight font-serif">User Directory</h1>
        <p className="text-muted-foreground mt-1 text-lg">All registered users in the system.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['all', 'student', 'organizer', 'admin'] as const).map(r => (
          <Card 
            key={r}
            className={`cursor-pointer transition-all hover:border-primary/40 ${roleFilter === r ? 'border-primary bg-primary/5' : ''}`}
            onClick={() => setRoleFilter(r)}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {r === 'all' ? 'Total Users' : r.charAt(0).toUpperCase() + r.slice(1) + 's'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-8 w-12" /> : (
                <div className={`text-3xl font-bold font-mono ${roleFilter === r ? 'text-primary' : ''}`}>
                  {counts[r]}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, email, major..."
          className="pl-9 h-11"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="border rounded-xl bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="font-semibold">User</TableHead>
              <TableHead className="font-semibold">Role</TableHead>
              <TableHead className="font-semibold hidden md:table-cell">Details</TableHead>
              <TableHead className="font-semibold hidden lg:table-cell">Goals / Organization</TableHead>
              <TableHead className="font-semibold hidden sm:table-cell">Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-10 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell className="hidden md:table-cell"><Skeleton className="h-6 w-32" /></TableCell>
                  <TableCell className="hidden lg:table-cell"><Skeleton className="h-6 w-40" /></TableCell>
                  <TableCell className="hidden sm:table-cell"><Skeleton className="h-6 w-24" /></TableCell>
                </TableRow>
              ))
            ) : filtered.length > 0 ? (
              filtered.map(user => (
                <TableRow key={user.id} className="hover:bg-secondary/20">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-foreground">{user.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">{user.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={roleBadgeVariant(user.role)} className="flex items-center gap-1 w-fit">
                      {roleIcon(user.role)}
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
                    {user.role === 'student' ? (
                      <span>
                        {user.major ? <span className="font-medium text-foreground">{user.major}</span> : '—'}
                        {user.year ? ` · Yr ${user.year}` : ''}
                      </span>
                    ) : user.role === 'organizer' ? (
                      <span>{user.organizationName || '—'}</span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell text-sm text-muted-foreground max-w-xs">
                    <p className="truncate">
                      {user.role === 'student'
                        ? (user.careerGoals || user.interests || '—')
                        : (user.eventTypes || '—')}
                    </p>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-sm text-muted-foreground font-mono">
                    {format(new Date(user.createdAt), 'MMM d, yyyy')}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  {search || roleFilter !== 'all' ? 'No users match your search.' : 'No users found.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {filtered.length > 0 && (
        <p className="text-sm text-muted-foreground text-center">
          Showing {filtered.length} of {counts.all} users
        </p>
      )}
    </div>
  );
}
