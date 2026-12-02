import { ToolListProps } from './record-types';
import { ToolCard } from './tool-card';

export function ToolList({ records }: ToolListProps) {
  if (records.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-xl text-slate-500">No tools found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {records.map((record) => (
        <ToolCard key={record.id} {...record} />
      ))}
    </div>
  );
}
