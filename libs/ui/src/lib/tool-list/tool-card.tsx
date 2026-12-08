import { RecordProps } from './record-types';
import { Surface } from '../surface/surface';
import { Text } from '../text/text';

import truncate from 'lodash/truncate';
import Link from 'next/link';
import { CompanyLogo } from './company-logo';
import { Badge } from '../badge/badge';
import { getVariantFromType } from './get-variant-from-type';
import ReactMarkdown from 'react-markdown';

export function ToolCard({
  id,
  name,
  slug,
  description,
  pricing,
  website_url,
  type,
}: RecordProps) {
  if (!name) {
    return null;
  }

  const truncatedDescription = truncate(description, {
    length: 160,
    separator: '…',
  });

  return (
    <Surface radius="2xl" interactive className="overflow-hidden">
      <Link
        href={{
          pathname: '/react-native-tools/[slug]',
          query: { slug },
        }}
      >
        <div className="flex h-full flex-col justify-between">
          <div className="justify-start">
            <div className="flex items-center justify-between">
              <Text as="h3" variant="s2" className="font-semibold">
                {name}
              </Text>
              {pricing && pricing.length > 0 && (
                <div className="group relative flex items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-400 px-4">
                  <Text
                    as="p"
                    variant="p2"
                    className="font-bold text-slate-400"
                  >
                    <small>{pricing[0]}</small>
                  </Text>

                  {/* shine box */}
                  <div className="z-5 group-hover:animate-shine absolute -inset-full top-0 block h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent to-slate-300 opacity-40" />
                </div>
              )}
            </div>

            <div className="my-4">
              <CompanyLogo name={name} websiteUrl={website_url} />
            </div>

            {/* A div, not a p: ReactMarkdown renders its own <p> elements. */}
            <Text as="div" variant="p1" className="mb-6 text-slate-400">
              <ReactMarkdown>{truncatedDescription}</ReactMarkdown>
            </Text>
          </div>

          <div className="flex flex-wrap gap-1">
            {type.map((t) => (
              <Badge key={t} size="sm" variant={getVariantFromType(t) as any}>
                {t}
              </Badge>
            ))}
          </div>
        </div>
      </Link>
    </Surface>
  );
}

export default ToolCard;
