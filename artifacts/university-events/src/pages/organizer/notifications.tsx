import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useListEvents, useSendEventNotification, useGetCurrentUser } from '@workspace/api-client-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Bell, Send, Loader2 } from 'lucide-react';

const notifSchema = z.object({
  eventId: z.string().min(1, 'Please select an event'),
  type: z.enum(['event_update', 'reminder']),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type NotifFormValues = z.infer<typeof notifSchema>;

export default function OrganizerNotifications() {
  const { data: user } = useGetCurrentUser();
  const { data: events, isLoading } = useListEvents();
  const sendMutation = useSendEventNotification();
  const { toast } = useToast();

  const myEvents = events?.filter(e => e.organizerId === user?.id && e.status === 'published') || [];

  const form = useForm<NotifFormValues>({
    resolver: zodResolver(notifSchema),
    defaultValues: {
      eventId: '',
      type: 'event_update',
      message: '',
    },
  });

  const onSubmit = (data: NotifFormValues) => {
    sendMutation.mutate({ 
      eventId: parseInt(data.eventId, 10), 
      data: { message: data.message, type: data.type } 
    }, {
      onSuccess: (res) => {
        toast({ 
          title: 'Notification Sent', 
          description: `Successfully delivered to ${res.count} registered attendees.` 
        });
        form.reset({ ...data, message: '' });
      },
      onError: () => {
        toast({ title: 'Failed to send', variant: 'destructive' });
      }
    });
  };

  return (
    <div className="max-w-3xl mx-auto animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight font-serif flex items-center gap-3">
          <Bell className="h-8 w-8 text-primary" /> Communications
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Broadcast updates and reminders to your event attendees.
        </p>
      </div>

      <Card>
        <CardHeader className="bg-secondary/30 border-b pb-4">
          <CardTitle>Send Announcement</CardTitle>
          <CardDescription>This will push a notification to the dashboard of everyone registered.</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6 pt-6">
              
              <FormField
                control={form.control}
                name="eventId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Event</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={isLoading ? "Loading events..." : "Select an active event"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {myEvents.map(event => (
                          <SelectItem key={event.id} value={event.id.toString()}>
                            {event.title} <span className="text-muted-foreground ml-2">({event.registrationCount} reg)</span>
                          </SelectItem>
                        ))}
                        {myEvents.length === 0 && !isLoading && (
                          <SelectItem value="none" disabled>No published events found</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="event_update">Important Update</SelectItem>
                        <SelectItem value="reminder">Event Reminder</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message Content</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="e.g. The location has changed to Room 402..." 
                        className="min-h-[120px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit" size="lg" disabled={sendMutation.isPending || myEvents.length === 0} className="w-full">
                {sendMutation.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...</>
                ) : (
                  <><Send className="mr-2 h-4 w-4" /> Broadcast Message</>
                )}
              </Button>
            </CardContent>
          </form>
        </Form>
      </Card>
    </div>
  );
}