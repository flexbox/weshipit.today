import type { ElementType, ReactNode } from 'react';
import { Text } from '../text/text';
import { cn } from '../utils/cn';

/**
 * Heading block of a landing-page section: eyebrow, title, lead.
 * Compose the parts you need; `align` on the root reaches the lead through a
 * CSS group, so the parts stay server components (no context).
 *
 * <SectionHeader align="left">
 *   <SectionHeader.Eyebrow>Tarif</SectionHeader.Eyebrow>
 *   <SectionHeader.Title>Un prix fixe.</SectionHeader.Title>
 *   <SectionHeader.Lead>Payé à la commande.</SectionHeader.Lead>
 * </SectionHeader>
 */

interface PartProps {
  children: ReactNode;
  className?: string;
}

function SectionHeaderRoot({
  align = 'center',
  children,
  className,
}: PartProps & { align?: 'center' | 'left' }) {
  return (
    <div
      data-align={align}
      className={cn(
        'group/section-header mb-12 data-[align=center]:text-center',
        className,
      )}
    >
      {children}
    </div>
  );
}

function SectionHeaderEyebrow({ children, className }: PartProps) {
  return (
    <Text variant="eyebrow" tone="accent" className={cn('mb-3', className)}>
      {children}
    </Text>
  );
}

function SectionHeaderTitle({
  as = 'h2',
  children,
  className,
}: PartProps & { as?: ElementType }) {
  return (
    <Text variant="h2" as={as} className={cn('mb-4', className)}>
      {children}
    </Text>
  );
}

function SectionHeaderLead({ children, className }: PartProps) {
  return (
    <Text
      variant="lead"
      tone="muted"
      className={cn(
        'max-w-2xl group-data-[align=center]/section-header:mx-auto',
        className,
      )}
    >
      {children}
    </Text>
  );
}

export const SectionHeader = Object.assign(SectionHeaderRoot, {
  Eyebrow: SectionHeaderEyebrow,
  Lead: SectionHeaderLead,
  Title: SectionHeaderTitle,
});
