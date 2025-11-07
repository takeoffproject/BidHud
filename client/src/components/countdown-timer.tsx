import { useEffect, useState } from 'react';
import { formatTimeRemaining, getTimeUrgency } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  endTime: string | Date;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export function CountdownTimer({ endTime, size = 'md', showIcon = true }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(formatTimeRemaining(endTime));
  const [urgency, setUrgency] = useState(getTimeUrgency(endTime));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(formatTimeRemaining(endTime));
      setUrgency(getTimeUrgency(endTime));
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime]);

  const urgencyColors = {
    normal: 'bg-muted text-muted-foreground',
    warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    critical: 'bg-destructive/10 text-destructive border-destructive/20',
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-0.5',
    lg: 'text-base px-3 py-1',
  };

  return (
    <Badge 
      variant="outline" 
      className={`${urgencyColors[urgency]} ${sizeClasses[size]} font-mono font-semibold`}
      data-testid="countdown-timer"
    >
      {showIcon && <Clock className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />}
      <span>{timeLeft}</span>
    </Badge>
  );
}
