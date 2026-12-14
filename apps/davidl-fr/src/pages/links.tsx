import React from 'react';
import Link from 'next/link';
import Page from '~/components/Page';
import Avatar from '~/components/Avatar';
import { H4, H5, P } from '~/components/Typography';
import {
  Button,
  PrimaryButton as PrimaryButtonStyle,
} from '~/components/Button/style';
import GlobalSeo from '~/components/SEO/GlobalSeo';
import { CAL_ONBOARDING_URL } from '~/utils/links';

const SEO_DATA = {
  seo_title: 'Automating React Native stuff to build more.',
  seo_description: 'How to reach me',
  image: {
    alt: 'David Leuliette Links',
  },
};

type LinkItem = { label: string; href: string; primary?: boolean };

const SECTIONS: { title: string; links: LinkItem[] }[] = [
  {
    title: 'Products',
    links: [
      {
        label: 'The Road to React Native',
        href: 'https://flexbox.gumroad.com/l/road-react-native/HELLO_FRIEND',
      },
      {
        label: 'Job Hunt Automation',
        href: 'https://flexbox.gumroad.com/l/job-hunt-automation/HELLO_FRIEND',
      },
      {
        label: 'Best French Artists Punchlines',
        href: 'https://displate.com/flexbox?art=5de0d8e5f393a',
      },
      {
        label: 'Office Hours Des Pirates',
        href: 'https://www.youtube.com/channel/UCO0X5b0mQ4eIHitXHXSFUyw?sub_confirmation=1',
      },
    ],
  },
  {
    title: 'Story',
    links: [
      { label: 'Talks and Workshops', href: '/talks' },
      {
        label: 'How David Develops with Mind Maps',
        href: 'https://mindnode.com/post/user-story-david',
      },
      {
        label: 'Q&A with David Leuliette',
        href: 'https://workspiration.org/david-leuliette',
      },
    ],
  },
  {
    title: 'Find me',
    links: [
      { label: 'Work with David', href: CAL_ONBOARDING_URL, primary: true },
      {
        label: 'X',
        href: 'https://twitter.com/intent/follow?screen_name=flexbox_',
      },
      { label: 'GitHub', href: 'https://github.com/flexbox' },
      { label: 'ProductHunt', href: 'https://www.producthunt.com/@flexbox' },
    ],
  },
];

// The global reset sets `button { margin: 0 }` outside any cascade layer, so
// it beats Tailwind's margin utilities. Spacing here comes from `gap` on the
// wrappers instead, and each link is an anchor styled as a button rather than
// a <button> nested inside an <a>.
// `!` because the shared button style (unlayered) sets nowrap and line-height 1.
const LINK_CLASS = 'min-h-12 w-full whitespace-normal! leading-tight!';

function LinkButton({ label, href, primary }: LinkItem) {
  const Styled = primary ? PrimaryButtonStyle : Button;
  if (href.startsWith('/')) {
    return (
      <Styled as={Link} href={href} className={LINK_CLASS}>
        {label}
      </Styled>
    );
  }
  return (
    <Styled
      as="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={LINK_CLASS}
    >
      {label}
    </Styled>
  );
}

export default function LinksPage() {
  return (
    <Page>
      <GlobalSeo data={SEO_DATA} slug="links" title="David Leuliette Links" />

      <div className="flex w-full max-w-xs flex-col items-center px-4 pb-16 box-content">
        <div className="mb-4">
          <Avatar />
        </div>
        <H4 className="text-center">David Leuliette ⚡</H4>
        <P className="text-center">Automating stuff to build more.</P>

        <nav className="mt-10 flex w-full flex-col gap-10">
          {SECTIONS.map((section) => (
            <section key={section.title} className="flex flex-col gap-3">
              <H5 className="text-center">{section.title}</H5>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {section.links.map((link) => (
                  <li key={link.label} className="m-0">
                    <LinkButton {...link} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </div>
    </Page>
  );
}
