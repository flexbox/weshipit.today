import { extractDomainName } from '@weshipit/utils';
import Image from 'next/image';
import { LOCAL_LOGO_DOMAINS } from './local-logos';

export interface CompanyLogoProps {
  name: string;
  size?: number;
  websiteUrl: string;
}

/**
 * Logos are served from apps/web/public/images/logos/<domain>.png.
 * To add one, see tools/fetch-company-logos.mjs. A domain without a file
 * falls back to the first letter of the name.
 */
export function CompanyLogo({
  name,
  size = 128,
  websiteUrl,
}: CompanyLogoProps) {
  const domain = extractDomainName(websiteUrl);

  if (!domain || !LOCAL_LOGO_DOMAINS.has(domain)) {
    return (
      <div
        role="img"
        aria-label={`Logo of ${name}`}
        style={{ fontSize: size / 2.5, height: size, width: size }}
        className="flex items-center justify-center rounded-xl bg-slate-100 font-semibold text-slate-500 dark:bg-slate-700 dark:text-slate-300"
      >
        {name.trim().charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <Image
      src={`/images/logos/${domain}.png`}
      alt={`Logo of ${name} compatible with React Native`}
      width={size}
      height={size}
      loading="lazy"
      className="rounded-xl"
    />
  );
}

export default CompanyLogo;
