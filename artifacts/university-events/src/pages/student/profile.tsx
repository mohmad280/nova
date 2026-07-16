import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useGetCurrentUser, useUpdateProfile } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { UserCircle, Save } from 'lucide-react';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  major: z.string().optional(),
  year: z.coerce.number().min(1).max(7).optional().or(z.literal('')),
  interests: z.string().optional(),
  skills: z.string().optional(),
  careerGoals: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function StudentProfile() {
  const { data: user, isLoading } = useGetCurrentUser();
  const updateMutation = useUpdateProfile();
  const { toast } = useToast();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      major: '',
      year: '' as any,
      interests: '',
      skills: '',
      careerGoals: '',
    },
  });

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name || '',
        major: user.major || '',
        year: user.year || '' as any,
        interests: user.interests || '',
        skills: user.skills || '',
        careerGoals: user.careerGoals || '',
      });
    }
  }, [user, form]);

  const onSubmit = (data: ProfileFormValues) => {
    // Clean up empty strings
    const payload = {
      ...data,
      year: data.year === '' ? undefined : Number(data.year),
    };

    updateMutation.mutate({ data: payload }, {
      onSuccess: () => {
        toast({ title: 'Profile updated', description: 'Your information has been saved.' });
      },
      onError: () => {
        toast({ title: 'Update failed', description: 'Something went wrong.', variant: 'destructive' });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-10 w-48 mb-8" />
        <Skeleton className="h-[600px] w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-12 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight font-serif">Profile Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your academic identity to get better event recommendations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Sidebar Info */}
        <div className="md:col-span-1 space-y-6">
          <Card className="text-center overflow-hidden border-none shadow-md bg-secondary/30">
            <div className="h-24 bg-primary/10"></div>
            <CardContent className="px-6 pb-6 pt-0 relative">
              <div className="h-20 w-20 bg-background border-4 border-background rounded-full mx-auto -mt-10 flex items-center justify-center shadow-sm">
                <UserCircle className="h-12 w-12 text-muted-foreground/50" />
              </div>
              <h2 className="text-xl font-bold mt-4 line-clamp-1">{user?.name}</h2>
              <p className="text-sm text-muted-foreground font-mono mt-1 line-clamp-1">{user?.email}</p>
              
              <div className="mt-6 flex flex-col gap-2">
                <div className="bg-background border rounded-lg py-2 px-3 flex justify-between items-center">
                  <span className="text-xs text-muted-foreground uppercase font-bold">Role</span>
                  <span className="text-sm font-semibold capitalize">{user?.role}</span>
                </div>
                <div className="bg-background border rounded-lg py-2 px-3 flex justify-between items-center">
                  <span className="text-xs text-muted-foreground uppercase font-bold">Joined</span>
                  <span className="text-sm font-medium">{user?.createdAt ? new Date(user.createdAt).getFullYear() : 'N/A'}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Form */}
        <div className="md:col-span-2">
          <Card className="border-border shadow-sm">
            <CardHeader className="border-b bg-card pb-4">
              <CardTitle>Academic Information</CardTitle>
              <CardDescription>
                This helps our AI recommend the perfect events for you.
              </CardDescription>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-6 pt-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="major"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Major / Field of Study</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Computer Science" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="year"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Year of Study</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value?.toString() || ""}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select year" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="1">1st Year (Freshman)</SelectItem>
                              <SelectItem value="2">2nd Year (Sophomore)</SelectItem>
                              <SelectItem value="3">3rd Year (Junior)</SelectItem>
                              <SelectItem value="4">4th Year (Senior)</SelectItem>
                              <SelectItem value="5">5th+ Year</SelectItem>
                              <SelectItem value="6">Master's</SelectItem>
                              <SelectItem value="7">PhD</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="interests"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Interests (comma separated)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. AI, Web Development, Design" {...field} />
                        </FormControl>
                        <FormDescription>Used for event matching.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="skills"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Skills (comma separated)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Python, React, Public Speaking" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="careerGoals"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Career Goals</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="What do you want to achieve after graduation? (e.g. Become a senior frontend engineer at a startup)" 
                            className="min-h-[100px] resize-y" 
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription>Required for the AI Learning Path feature.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter className="border-t bg-secondary/10 px-6 py-4">
                  <Button type="submit" disabled={updateMutation.isPending} className="ml-auto min-w-[120px]">
                    {updateMutation.isPending ? 'Saving...' : <><Save className="mr-2 h-4 w-4" /> Save Changes</>}
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>
      </div>
    </div>
  );
}