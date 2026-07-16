import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';

export function RootRedirect() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        setLocation('/login');
      } else if (user.role === 'student') {
        setLocation('/student/dashboard');
      } else if (user.role === 'organizer') {
        setLocation('/organizer/dashboard');
      } else if (user.role === 'admin') {
        setLocation('/admin/dashboard');
      }
    }
  }, [user, isLoading, setLocation]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Skeleton className="h-12 w-12 rounded-full" />
    </div>
  );
}