import { getVariantFromType } from '../tool-list/get-variant-from-type';
import { Badge } from '../badge/badge';

export interface BadgeListProps {
  tags: string[];
  size?: 'sm' | 'md';
}

interface BadgeListItemProps {
  item: string;
  size?: 'sm' | 'md';
}

function BadgeListItem({ item, size }: BadgeListItemProps) {
  const variant = getVariantFromType(item);

  return (
    <Badge variant={variant as any} size={size} className="mr-2">
      {item}
    </Badge>
  );
}

export function BadgeList({ size, tags }: BadgeListProps) {
  return (
    <ul className="flex list-none flex-wrap pl-0">
      {tags?.map((item, index) => (
        <li key={`platform-${index}`} className="mb-2 mr-2">
          <BadgeListItem item={item} size={size} />
        </li>
      ))}
    </ul>
  );
}

export default BadgeList;
