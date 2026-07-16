import { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRegisterUser } from '@workspace/api-client-react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { CalendarDays, ArrowRight, UserCircle, Users, ShieldAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['student', 'organizer', 'admin']),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [location, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  
  // Extract role from URL search params if present
  const [defaultRole, setDefaultRole] = useState<'student' | 'organizer' | 'admin'>('student');
  
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const roleParam = searchParams.get('role');
    if (roleParam === 'organizer' || roleParam === 'admin' || roleParam === 'student') {
      setDefaultRole(roleParam);
    }
  }, []);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: defaultRole,
    },
  });

  // Update form when defaultRole changes
  useEffect(() => {
    form.setValue('role', defaultRole);
  }, [defaultRole, form]);

  const registerMutation = useRegisterUser();

  const onSubmit = (data: RegisterFormValues) => {
    registerMutation.mutate({ data }, {
      onSuccess: (res) => {
        login(res.token);
        toast({ title: 'Account created successfully!' });
        if (res.user.role === 'student') setLocation('/student/dashboard');
        else if (res.user.role === 'organizer') setLocation('/organizer/dashboard');
        else if (res.user.role === 'admin') setLocation('/admin/dashboard');
      },
      onError: (error: any) => {
        toast({
          title: 'Registration failed',
          description: error?.data?.message || 'Please check your information and try again.',
          variant: 'destructive',
        });
      }
    });
  };

  const selectedRole = form.watch('role');

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      {/* Form Section */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative order-2 md:order-1">
        <div className="absolute top-6 left-6 md:hidden flex items-center gap-2 font-bold text-lg">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
            <CalendarDays className="h-5 w-5" />
          </div>
          Nexus
        </div>

        <Card className="w-full max-w-lg border-0 shadow-none sm:border sm:shadow-lg bg-transparent sm:bg-card">
          <CardHeader className="space-y-3 pb-6">
            <CardTitle className="text-3xl font-bold tracking-tight">Create an account</CardTitle>
            <CardDescription className="text-base text-muted-foreground">
              Join the academic event network today.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                
                {/* Role Selector */}
                <div className="space-y-3 mb-6">
                  <FormLabel className="font-semibold text-foreground/80 block">Select Role</FormLabel>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => form.setValue('role', 'student')}
                      className={cn(
                        "flex flex-col items-center justify-center p-4 border rounded-xl transition-all",
                        selectedRole === 'student' 
                          ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/20" 
                          : "border-border hover:border-primary/50 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <UserCircle className="h-6 w-6 mb-2" />
                      <span className="font-semibold text-sm">Student</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => form.setValue('role', 'organizer')}
                      className={cn(
                        "flex flex-col items-center justify-center p-4 border rounded-xl transition-all",
                        selectedRole === 'organizer' 
                          ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/20" 
                          : "border-border hover:border-primary/50 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Users className="h-6 w-6 mb-2" />
                      <span className="font-semibold text-sm">Organizer</span>
                    </button>
                  </div>
                  {/* Hidden input to register role in form state */}
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <input type="hidden" {...field} />
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-foreground/80">Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" className="h-11 px-4" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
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
                      <FormLabel className="font-semibold text-foreground/80">Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" className="h-11 px-4" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <Button type="submit" className="w-full h-11 text-base font-semibold group mt-4" disabled={registerMutation.isPending}>
                  {registerMutation.isPending ? 'Creating account...' : 'Create Account'}
                  {!registerMutation.isPending && <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />}
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="justify-center border-t border-border/50 pt-6 mt-6">
            <div className="text-sm text-muted-foreground flex gap-1">
              Already have an account?
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Log in
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>

      {/* Visual Section */}
      <div className="hidden md:flex flex-1 bg-secondary border-l border-border flex-col justify-between p-12 relative overflow-hidden order-1 md:order-2">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/10 pointer-events-none" />
        
        <div className="relative z-10 ml-auto">
          <div className="flex items-center gap-3 text-2xl font-bold mb-12 text-secondary-foreground">
            <div className="bg-primary text-primary-foreground p-2 rounded-lg">
              <CalendarDays className="h-8 w-8" />
            </div>
            Nexus Events
          </div>
        </div>
        
        <div className="relative z-10 max-w-lg ml-auto text-right">
          <h2 className="text-4xl font-bold tracking-tight leading-tight text-secondary-foreground mb-6 font-serif">
            Design your academic journey.
          </h2>
          <p className="text-lg text-secondary-foreground/70 font-sans ml-auto">
            {selectedRole === 'student' 
              ? 'Discover workshops, seminars, and networking events tailored to your career goals. Build your skills outside the classroom.'
              : 'Plan, execute, and analyze events that matter. Get deep insights into engagement and student success.'}
          </p>
        </div>
        
        <div className="relative z-10 text-sm font-mono text-secondary-foreground/50 text-right ml-auto">
          System v2.4.1 — Regional Node
        </div>
      </div>
    </div>
  );
}