import { CheckIcon } from '@heroicons/react/24/outline';
import type { ReactNode } from 'react';
import { Icon } from '../icon/icon';
import { Text } from '../text/text';
import { cn } from '../utils/cn';

/**
 * List of included items, each led by a check mark (pricing cards, offers).
 *
 * <CheckList>
 *   <CheckList.Item>Ton app iPhone et Android</CheckList.Item>
 * </CheckList>
 */

interface PartProps {
  children: ReactNode;
  className?: string;
}

function CheckListRoot({ children, className }: PartProps) {
  return <ul className={cn('space-y-3', className)}>{children}</ul>;
}

function CheckListItem({ children, className }: PartProps) {
  return (
    <Text
      as="li"
      variant="c1"
      className={cn('flex items-start gap-3', className)}
    >
      <Icon icon={CheckIcon} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </Text>
  );
}

export const CheckList = Object.assign(CheckListRoot, { Item: CheckListItem });
