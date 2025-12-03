import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { Notification } from '@/lib/NotificationContext';

interface NotificationDetailModalProps {
  open: boolean;
  onClose: () => void;
  notification: Notification | null;
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'success':
      return <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />;
    case 'error':
      return <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />;
    case 'warning':
      return <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />;
    case 'info':
      return <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
    default:
      return <Info className="w-5 h-5" />;
  }
};

const formatFullTimestamp = (timestamp: string) => {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

export function NotificationDetailModal({
  open,
  onClose,
  notification
}: NotificationDetailModalProps) {
  if (!notification) return null;

  // Check if this is a summary notification (daily or monthly)
  const isSummary = notification.action === 'daily_summary' || 
                    notification.action === 'monthly_summary' ||
                    notification.source === 'Daily Summary' ||
                    notification.source === 'Monthly Summary' ||
                    (notification.message && notification.message.length > 200);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm max-h-[70vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="px-3 pt-3 pb-2 flex-shrink-0 border-b border-border">
          <DialogTitle className="flex items-center gap-2 text-sm">
            {getNotificationIcon(notification.type)}
            <span className="truncate">{notification.title || 'Notification'}</span>
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            {formatFullTimestamp(notification.createdAt)}
          </p>
        </DialogHeader>
        
        <ScrollArea className="flex-1 max-h-[50vh]">
          <div className="px-3 py-2 pr-5">
            <div className={`text-xs text-foreground leading-relaxed ${isSummary ? 'whitespace-pre-wrap' : ''}`}>
              {notification.message}
            </div>
          </div>
        </ScrollArea>

        <div className="flex justify-end px-3 py-2 border-t border-border flex-shrink-0">
          <Button onClick={onClose} variant="outline" size="sm" className="h-7 text-xs">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}


