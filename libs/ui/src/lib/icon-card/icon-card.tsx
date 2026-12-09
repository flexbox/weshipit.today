import type { ComponentType, ElementType, ReactNode } from 'react';
import { Icon } from '../icon/icon';
import { Surface } from '../surface/surface';
import { Text } from '../text/text';
import { cn } from '../utils/cn';

/**
 * Raised card with an icon tile, a short title and a line of text: problems,
 * features, benefits. Server component, unlike the animated `FeatureGrid`.
 *
 * <IconCardGrid>
 *   <IconCard icon={MapPinIcon} title="La fiche en arrivant">
 *     Sur place, l’app rappelle le chantier.
 *   </IconCard>
 * </IconCardGrid>
 */

export type IconComponent = ComponentType<{ className?: string }>;

export function IconTile({
  className,
  icon,
}: {
  className?: string;
  icon: IconComponent;
}) {
  return (
    <span
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400',
        className,
      )}
    >
      <Icon icon={icon} />
    </span>
  );
}

export function IconCard({
  children,
  className,
  icon,
  title,
  titleAs = 'h3',
}: {
  children: ReactNode;
  className?: string;
  icon: IconComponent;
  title: ReactNode;
  /** Heading level of the title, `h3` by default. */
  titleAs?: ElementType;
}) {
  return (
    <Surface elevation="raised" padding="sm" className={className}>
      <IconTile icon={icon} className="mb-4" />
      <Text variant="h6" as={titleAs} className="mb-1">
        {title}
      </Text>
      <Text variant="c1" tone="muted">
        {children}
      </Text>
    </Surface>
  );
}

export function IconCardGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {children}
    </div>
  );
}
