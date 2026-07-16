import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useGenerateEventPlan } from '@workspace/api-client-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Loader2, CalendarClock, ListChecks, CheckCircle2, Lightbulb } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const planSchema = z.object({
  eventType: z.string().min(2, 'Required'),
  goal: z.string().min(5, 'Required'),
  expectedAttendees: z.coerce.number().min(10),
  budget: z.string().min(1),
  additionalNotes: z.string().optional(),
});

type PlanFormValues = z.infer<typeof planSchema>;

export default function OrganizerAiPlanner() {
  const [showPlan, setShowPlan] = useState(false);
  const generateMutation = useGenerateEventPlan();

  const form = useForm<PlanFormValues>({
    resolver: zodResolver(planSchema),
    defaultValues: {
      eventType: '',
      goal: '',
      expectedAttendees: 50,
      budget: '',
      additionalNotes: '',
    },
  });

  const onSubmit = (data: PlanFormValues) => {
    generateMutation.mutate({ data }, {
      onSuccess: () => {
        setShowPlan(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  };

  const plan = generateMutation.data;

  return (
    <div className="max-w-6xl mx-auto pb-12 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight font-serif flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-primary" /> AI Event Architect
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Describe what you want to achieve. Our AI will generate a complete run-of-show, checklist, and creative ideas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className={`lg:col-span-${showPlan ? '4' : '6'}`}>
          <Card className={showPlan ? "sticky top-6" : ""}>
            <CardHeader className="bg-secondary/30 border-b pb-4">
              <CardTitle>Event Parameters</CardTitle>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-4 pt-6">
                  <FormField
                    control={form.control}
                    name="eventType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Format</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 2-day Hackathon, Alumni Panel" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="goal"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Primary Goal</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Teach React basics to freshmen" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="expectedAttendees"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Est. Attendees</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="budget"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Budget Level</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Low, $500, Zero" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="additionalNotes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Special Constraints</FormLabel>
                        <FormControl>
                          <Textarea placeholder="e.g. Needs to happen outdoors, must include a coffee break" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button type="submit" className="w-full font-bold group" disabled={generateMutation.isPending}>
                    {generateMutation.isPending ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Synthesizing...</>
                    ) : (
                      <><Sparkles className="mr-2 h-4 w-4" /> Generate Blueprint</>
                    )}
                  </Button>
                </CardContent>
              </form>
            </Form>
          </Card>
        </div>

        {showPlan && plan && (
          <div className="lg:col-span-8 space-y-6 animate-in slide-in-from-right-8 duration-500">
            <Card className="border-primary/20 shadow-md overflow-hidden">
              <div className="bg-primary text-primary-foreground p-6">
                <Badge className="bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground mb-3 font-mono border-none">AI GENERATED BLUEPRINT</Badge>
                <h2 className="text-2xl font-bold font-serif leading-tight">Your Event Architecture</h2>
              </div>
              
              <CardContent className="p-0">
                {/* Timeline */}
                <div className="p-6">
                  <h3 className="text-lg font-bold flex items-center gap-2 mb-6">
                    <CalendarClock className="h-5 w-5 text-primary" /> Run of Show
                  </h3>
                  <div className="relative border-l-2 border-primary/20 ml-3 space-y-8 pb-4">
                    {plan.timeline.map((item, i) => (
                      <div key={i} className="relative pl-6">
                        <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-background border-2 border-primary"></div>
                        <div className="font-mono text-sm font-bold text-primary mb-1">{item.time} {item.duration && <span className="text-muted-foreground font-sans font-normal ml-2">({item.duration})</span>}</div>
                        <div className="font-medium text-foreground">{item.activity}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Segments & Supplies */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 bg-secondary/10">
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                      <ListChecks className="h-5 w-5 text-primary" /> Requirements
                    </h3>
                    <ul className="space-y-3">
                      {plan.supplies.map((supply, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                          <span>{supply}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
                      <Lightbulb className="h-5 w-5 text-primary" /> Creative Twists
                    </h3>
                    <ul className="space-y-3">
                      {plan.ideas.map((idea, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <div className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5"></div>
                          <span>{idea}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}