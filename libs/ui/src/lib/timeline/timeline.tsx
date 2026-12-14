import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

/**
 * Vertical timeline with a time marker per step. On desktop the steps
 * alternate: text left and visual right, then the other way round. The
 * alternation is pure CSS (odd/even), so the parts stay server components.
 *
 * <Timeline>
 *   <Timeline.Item time="7:30">
 *     <Timeline.Content>…title, text, badge…</Timeline.Content>
 *     <Timeline.Visual>…screen mockup…</Timeline.Visual>
 *   </Timeline.Item>
 * </Timeline>
 */

interface PartProps {
  children: ReactNode;
  className?: string;
}

function TimelineRoot({ children, className }: PartProps) {
  return (
    <ol
      className={cn(
        'relative before:absolute before:inset-y-0 before:left-[18px] before:w-0.5 before:bg-gradient-to-b before:from-border before:via-accent/30 before:to-border md:before:left-1/2 md:before:-translate-x-px',
        className,
      )}
    >
      {children}
    </ol>
  );
}

function TimelineItem({
  children,
  className,
  time,
}: PartProps & {
  /** Marker on the line, e.g. "7:30". */
  time: ReactNode;
}) {
  return (
    <li
      className={cn(
        'group/timeline-item mb-10 grid grid-cols-[44px_minmax(0,1fr)] items-center gap-x-3.5 gap-y-3 md:mb-9 md:grid-cols-[minmax(0,1fr)_80px_minmax(0,1fr)] md:gap-0',
        className,
      )}
    >
      <span className="relative z-10 col-start-1 row-start-1 justify-self-start rounded-full border-2 border-accent bg-card px-1.5 py-1 font-display text-xs font-bold text-accent md:col-start-2 md:justify-self-center md:px-2.5 md:py-1.5 md:text-sm">
        {time}
      </span>
      {children}
    </li>
  );
}

function TimelineContent({ children, className }: PartProps) {
  return (
    <div
      className={cn(
        'col-start-2 row-start-1 min-w-0',
        'md:group-odd/timeline-item:col-start-1 md:group-odd/timeline-item:pr-2 md:group-odd/timeline-item:text-right',
        'md:group-even/timeline-item:col-start-3 md:group-even/timeline-item:pl-2',
        className,
      )}
    >
      {children}
    </div>
  );
}

function TimelineVisual({ children, className }: PartProps) {
  return (
    <div
      className={cn(
        'col-start-2 row-start-2 min-w-0 w-full max-w-[340px] md:row-start-1',
        'md:group-odd/timeline-item:col-start-3',
        'md:group-even/timeline-item:col-start-1 md:group-even/timeline-item:justify-self-end',
        className,
      )}
    >
      {children}
    </div>
  );
}

export const Timeline = Object.assign(TimelineRoot, {
  Content: TimelineContent,
  Item: TimelineItem,
  Visual: TimelineVisual,
});
