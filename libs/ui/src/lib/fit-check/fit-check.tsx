import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import type { ElementType, ReactNode } from 'react';
import { Icon } from '../icon/icon';
import { Surface } from '../surface/surface';
import { Text } from '../text/text';
import { cn } from '../utils/cn';

/**
 * Two cards side by side: who the offer is for, who it is not for.
 * Put a `SectionHeader` above it for the section title.
 *
 * <FitCheck>
 *   <FitCheck.Yes title="Oui, fonce" items={yes} />
 *   <FitCheck.No title="Passe ton chemin" items={no}>
 *     Besoin de done-for-you ? Voir notre audit.
 *   </FitCheck.No>
 * </FitCheck>
 */

interface FitCheckRootProps {
  children: ReactNode;
  className?: string;
}

interface FitCheckCardProps {
  /** Optional note under the list, e.g. where to go instead. */
  children?: ReactNode;
  className?: string;
  /** One line per entry. */
  items: ReactNode[];
  /** Card heading, without the emoji: the card adds ✅ or ❌. */
  title: ReactNode;
  /** Heading level of the card title. */
  titleAs?: ElementType;
}

function FitCheckRoot({ children, className }: FitCheckRootProps) {
  return (
    <div className={cn('grid gap-8 md:grid-cols-2', className)}>{children}</div>
  );
}

function FitCheckYes({
  children,
  className,
  items,
  title,
  titleAs = 'h3',
}: FitCheckCardProps) {
  return (
    <Surface variant="primary" className={className}>
      <Text tone="primary" variant="h4" as={titleAs} className="mb-4">
        <span aria-hidden="true">✅ </span>
        {title}
      </Text>
      <ul className="space-y-3">
        {items.map((item, index) => (
          <Text
            as="li"
            variant="small"
            key={index}
            className="flex items-start gap-3"
          >
            <Icon icon={CheckIcon} className="mt-0.5 shrink-0" />
            <span>{item}</span>
          </Text>
        ))}
      </ul>
      {children && (
        <Text variant="small" tone="muted" className="mt-6">
          {children}
        </Text>
      )}
    </Surface>
  );
}

function FitCheckNo({
  children,
  className,
  items,
  title,
  titleAs = 'h3',
}: FitCheckCardProps) {
  return (
    <Surface className={className}>
      <Text tone="muted" variant="h4" as={titleAs} className="mb-4">
        <span aria-hidden="true">❌ </span>
        {title}
      </Text>
      <ul className="space-y-3">
        {items.map((item, index) => (
          <Text
            as="li"
            variant="small"
            tone="muted"
            key={index}
            className="flex items-start gap-3"
          >
            <Icon
              icon={XMarkIcon}
              tone="destructive"
              className="mt-0.5 shrink-0"
            />
            <span>{item}</span>
          </Text>
        ))}
      </ul>
      {children && (
        <Text variant="small" tone="muted" className="mt-6">
          {children}
        </Text>
      )}
    </Surface>
  );
}

export const FitCheck = Object.assign(FitCheckRoot, {
  No: FitCheckNo,
  Yes: FitCheckYes,
});
