import { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useLoginUser } from '@workspace/api-client-react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { CalendarDays, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const loginMutation = useLoginUser();

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate({ data }, {
      onSuccess: (res) => {
        login(res.token);
        toast({ title: 'Welcome back!' });
        if (res.user.role === 'student') setLocation('/student/dashboard');
        else if (res.user.role === 'organizer') setLocation('/organizer/dashboard');
        else if (res.user.role === 'admin') setLocation('/admin/dashboard');
      },
      onError: () => {
        toast({
          title: 'Login failed',
          description: 'Please check your credentials and try again.',
          variant: 'destructive',
        });
      }
    });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      {/* Visual Section */}
      <div className="hidden md:flex flex-1 bg-primary text-primary-foreground flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center mix-blend-overlay" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 text-2xl font-bold mb-12">
            <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
              <CalendarDays className="h-8 w-8" />
            </div>
            Nexus Events
          </div>
          
          <h1 className="text-5xl font-bold tracking-tight leading-tight max-w-lg mb-6 font-serif">
            The nervous system of campus life.
          </h1>
          <p className="text-lg text-primary-foreground/80 max-w-md font-sans">
            Plan, discover, and manage academic events with absolute precision. A cockpit built for those who care about getting things right.
          </p>
        </div>
        
        <div className="relative z-10 text-sm font-mono text-primary-foreground/60">
          © {new Date().getFullYear()} University Event Management System
        </div>
      </div>

      {/* Form Section */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="absolute top-6 left-6 md:hidden flex items-center gap-2 font-bold text-lg">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
            <CalendarDays className="h-5 w-5" />
          </div>
          Nexus
        </div>

        <Card className="w-full max-w-md border-0 shadow-none sm:border sm:shadow-lg bg-transparent sm:bg-card">
          <CardHeader className="space-y-3 pb-6">
            <CardTitle className="text-3xl font-bold tracking-tight">Log in</CardTitle>
            <CardDescription className="text-base text-muted-foreground">
              Enter your credentials to access your dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-foreground/80">University Email</FormLabel>
                      <FormControl>
                        <Input placeholder="name@university.edu" className="h-11 px-4" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel className="font-semibold text-foreground/80">Password</FormLabel>
                        <a href="#" className="text-sm font-medium text-primary hover:underline">Forgot password?</a>
                      </div>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" className="h-11 px-4" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full h-11 text-base font-semibold group" disabled={loginMutation.isPending}>
                  {loginMutation.isPending ? 'Logging in...' : 'Log In'}
                  {!loginMutation.isPending && <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />}
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 pt-6 text-center border-t border-border/50 mt-6">
            <div className="text-sm text-muted-foreground">
              Don't have an account?
            </div>
            <div className="flex gap-4 w-full justify-center">
              <Link href="/register?role=student" className="text-sm font-semibold text-primary hover:underline">
                Join as Student
              </Link>
              <div className="w-px h-4 bg-border"></div>
              <Link href="/register?role=organizer" className="text-sm font-semibold text-primary hover:underline">
                Join as Organizer
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}