import { useParams } from 'wouter';
import { useGetEventFeedback } from '@workspace/api-client-react';
import { OrganizerEventLayout } from './event-layout';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';

export default function EventFeedback() {
  const { id } = useParams();
  const eventId = parseInt(id || '0', 10);

  const { data: feedbacks, isLoading } = useGetEventFeedback(eventId, {
    query: { enabled: !!eventId, queryKey: ['/api/events', eventId, 'feedback'] }
  });

  const renderStars = (rating: number) => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star} 
            className={`h-4 w-4 ${star <= rating ? 'text-amber-500 fill-amber-500' : 'text-muted/50'}`} 
          />
        ))}
      </div>
    );
  };

  return (
    <OrganizerEventLayout>
      <div className="space-y-6">
        <h3 className="text-lg font-bold font-serif mb-4">Attendee Feedback</h3>
        
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
          </div>
        ) : feedbacks && feedbacks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {feedbacks.map((feedback) => (
              <Card key={feedback.id} className="bg-card">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="font-semibold">{feedback.userName || 'Anonymous Student'}</div>
                      <div className="text-xs text-muted-foreground font-mono mt-0.5">
                        {format(new Date(feedback.createdAt), 'MMM d, yyyy')}
                      </div>
                    </div>
                    {renderStars(feedback.rating)}
                  </div>
                  
                  {feedback.comment && (
                    <div className="mb-4">
                      <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">Comment</div>
                      <p className="text-sm text-foreground">{feedback.comment}</p>
                    </div>
                  )}
                  
                  {feedback.suggestions && (
                    <div className="bg-secondary/30 p-3 rounded-lg border border-border/50">
                      <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">Suggestions</div>
                      <p className="text-sm italic text-muted-foreground">{feedback.suggestions}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-card rounded-xl border border-dashed">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-medium">No feedback yet</h3>
            <p className="text-muted-foreground mt-1 max-w-sm mx-auto">
              Students can leave feedback after the event has concluded. Remind them to check their dashboards.
            </p>
          </div>
        )}
      </div>
    </OrganizerEventLayout>
  );
}