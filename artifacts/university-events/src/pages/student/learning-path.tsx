import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useGetLearningPath, useUpdateProfile, useGetCurrentUser } from '@workspace/api-client-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Target, ArrowRight, BookOpen, Route as RouteIcon, CheckCircle2 } from 'lucide-react';
import { Link } from 'wouter';

export default function StudentLearningPath() {
  const queryClient = useQueryClient();
  const { data: user } = useGetCurrentUser();
  const { data: path, isLoading: pathLoading } = useGetLearningPath();
  
  const [goal, setGoal] = useState(user?.careerGoals || '');
  const updateProfile = useUpdateProfile();
  const { toast } = useToast();

  const handleGenerate = () => {
    const trimmedGoal = goal.trim();
    if (!trimmedGoal) {
      toast({ title: 'Please enter a goal', variant: 'destructive' });
      return;
    }
    
    updateProfile.mutate({ data: { careerGoals: trimmedGoal } }, {
      onSuccess: () => {
        // Invalidate user cache so careerGoals is refreshed, then refetch learning path
        queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
        queryClient.invalidateQueries({ queryKey: ['/api/ai/learning-path'] });
        toast({ title: 'Learning path generated!', description: 'Your personalized curriculum is ready.' });
      },
      onError: () => {
        toast({ title: 'Failed to update goal', variant: 'destructive' });
      }
    });
  };

  const hasPath = !!path && path.steps && path.steps.length > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-primary text-primary-foreground p-8 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
        <div className="relative z-10 max-w-xl">
          <div className="flex items-center gap-2 text-primary-foreground/80 font-medium mb-3 tracking-wider uppercase text-sm">
            <Sparkles className="h-4 w-4" /> AI-Powered Curriculum
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif mb-4 leading-tight">Design Your Future</h1>
          <p className="text-primary-foreground/90 text-lg">
            Tell us your career ambition and we'll generate a custom sequence of events to get you there.
          </p>
        </div>
        
        <Card className="w-full md:w-80 relative z-10 border-0 shadow-xl bg-background/95 backdrop-blur">
          <CardContent className="p-5 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Your Career Goal</label>
              <Input 
                placeholder="e.g. Data Scientist, Product Manager..." 
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                className="bg-background"
              />
              {user?.careerGoals && goal !== user.careerGoals && (
                <p className="text-xs text-muted-foreground">Current: {user.careerGoals}</p>
              )}
            </div>
            <Button 
              className="w-full group" 
              onClick={handleGenerate}
              disabled={updateProfile.isPending || pathLoading}
            >
              {updateProfile.isPending || pathLoading ? (
                'Analyzing...'
              ) : (
                <>Generate Path <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" /></>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {pathLoading || updateProfile.isPending ? (
        <div className="space-y-6 pt-8">
          <div className="flex items-center justify-center mb-8">
            <div className="animate-pulse flex flex-col items-center">
              <RouteIcon className="h-12 w-12 text-primary/40 mb-4" />
              <p className="text-muted-foreground font-medium">Mapping your journey...</p>
            </div>
          </div>
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : hasPath ? (
        <div className="relative pt-4">
          <div className="absolute left-8 top-8 bottom-8 w-px bg-border hidden md:block"></div>
          
          <div className="mb-4 text-sm text-muted-foreground font-medium bg-secondary/30 border rounded-lg px-4 py-2 inline-flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            Path for: <span className="font-semibold text-foreground">{path.goal}</span>
          </div>

          <div className="space-y-8 mt-4">
            {path.steps.map((step, index) => (
              <div key={index} className="relative flex flex-col md:flex-row gap-6 group">
                <div className="hidden md:flex shrink-0 w-16 items-start justify-center relative z-10">
                  <div className="h-10 w-10 rounded-full bg-background border-2 border-primary text-primary flex items-center justify-center font-bold font-mono shadow-sm group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    {step.order}
                  </div>
                </div>
                
                <Card className="flex-1 hover-elevate transition-all border-border/60 hover:border-primary/30">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="md:hidden text-primary font-mono font-bold text-sm mb-1">STEP {step.order}</div>
                        <CardTitle className="text-xl">{step.title}</CardTitle>
                      </div>
                      <Target className="h-5 w-5 text-muted-foreground/50" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                  </CardContent>
                  {step.eventId && step.eventTitle && (
                    <CardFooter className="bg-secondary/30 border-t py-4 px-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-4">
                        <div className="flex items-start gap-2">
                          <BookOpen className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-semibold text-foreground leading-tight">{step.eventTitle}</p>
                            <p className="text-xs text-muted-foreground">Recommended Event</p>
                          </div>
                        </div>
                        <Button variant="secondary" size="sm" className="shrink-0" asChild>
                          <Link href={`/student/events/${step.eventId}`}>View Event</Link>
                        </Button>
                      </div>
                    </CardFooter>
                  )}
                </Card>
              </div>
            ))}
          </div>
          
          <div className="mt-12 text-center p-8 bg-card border rounded-2xl border-dashed">
            <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-bold font-serif mb-2">The journey doesn't end here</h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">Complete these steps and update your career goal to generate the next phase of your learning path.</p>
            <Button variant="outline" asChild>
              <Link href="/student/events">Browse All Events</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          <RouteIcon className="h-16 w-16 mx-auto text-muted-foreground/20 mb-4" />
          <p className="text-lg font-medium">Enter a career goal above to see your personalized learning path.</p>
          <p className="text-sm mt-2">We'll match the best events on campus to your ambitions.</p>
        </div>
      )}
    </div>
  );
}
