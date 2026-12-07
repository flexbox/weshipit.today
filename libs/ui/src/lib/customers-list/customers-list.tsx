import Image from 'next/image';
import Link from 'next/link';
import { Surface } from '../surface/surface';
import { Text } from '../text/text';
import { Url } from 'next/dist/shared/lib/router/router';
import LinkButton from '../button/link-button';

export interface CustomerProps {
  slug: string;
  name: string;
  logo: string;
  industry?: string;
  /** Link to the customer's case study, when there is one. */
  href?: string;
}

export interface CustomersListProps {
  customers: CustomerProps[];
  hrefOnboarding: Url;
}

export function CustomersList({
  customers,
  hrefOnboarding,
}: CustomersListProps) {
  return (
    <div className="grid auto-rows-fr gap-4 md:grid-cols-3">
      {customers.map((customer) => (
        <Surface
          key={customer.slug}
          className="overflow-hidden flex flex-col items-center justify-between text-center"
          padding="sm"
          radius="2xl"
        >
          <Image
            src={customer.logo}
            alt={customer.name}
            width={120}
            height={120}
            // The logos switch to white in dark mode. This takes the colour
            // out of the marks that keep their brand colour, and lifts them:
            // a deep blue turns into a grey too dark for the card.
            className="dark:brightness-150 dark:grayscale"
          />
          <Text as="p" variant="p2" className="opacity-40">
            {customer.industry}
          </Text>
          {customer.href && (
            <Link
              href={customer.href}
              className="mt-2 text-sm font-semibold text-blue-600 underline-offset-4 hover:underline dark:text-blue-400"
            >
              Read the <span className="sr-only">{customer.name} </span>case
              study
            </Link>
          )}
        </Surface>
      ))}
      <Surface padding="sm" radius="2xl" className="overflow-hidden">
        <div className="flex flex-col items-center h-full justify-center text-center gap-3">
          <Text as="p" variant="p2" className="opacity-40">
            is your company missing?
          </Text>
          <LinkButton
            href={hrefOnboarding}
            size="xl"
            variant="primary"
            isExternalLink
            withExternalLinkIcon
          >
            Add your logo today
          </LinkButton>
        </div>
      </Surface>
    </div>
  );
}
