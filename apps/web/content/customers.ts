/**
 * The companies we worked with. Edit this file to add one.
 *
 * `slug` is also the name of the logo in `public/images/customers/<slug>.svg`
 * and of the case study in `content/customers/<slug>.md`, when there is one.
 */
export interface Customer {
  slug: string;
  name: string;
  industry: string;
  logo: string;
  /** In the logo wall of the home page, /about and /bonjour. */
  homepage?: boolean;
  /** In the logo wall of /audit. */
  audit?: boolean;
}

const list: Omit<Customer, 'logo'>[] = [
  {
    homepage: true,
    industry: 'Education',
    name: 'React GraphQL Academy',
    slug: 'react-grahql-academy',
  },
  { homepage: true, industry: 'Insurance', name: 'Axa', slug: 'axa' },
  {
    homepage: true,
    industry: 'Fintech',
    name: 'Smart Pension',
    slug: 'smart-pension',
  },
  {
    industry: 'Education',
    name: "Université du Littoral-Côte-d'Opale",
    slug: 'universite-du-littoral-cote-d-opale',
  },
  {
    audit: true,
    homepage: true,
    industry: 'Fintech',
    name: 'Mahalo Banking',
    slug: 'mahalo-banking',
  },
  { homepage: true, industry: 'Media', name: 'M6', slug: 'm6' },
  { industry: 'Retail', name: 'Retail Shake', slug: 'retail-shake' },
  { industry: 'Dating', name: 'Spark Dating', slug: 'spark-dating' },
  { homepage: true, industry: 'Gardening', name: 'Plantura', slug: 'plantura' },
  { homepage: true, industry: 'Gaming', name: 'Nacon', slug: 'nacon' },
  {
    audit: true,
    homepage: true,
    industry: 'Media',
    name: 'Shoootin',
    slug: 'shoootin',
  },
  { homepage: true, industry: 'Health', name: 'DrData', slug: 'drdata' },
  {
    audit: true,
    homepage: true,
    industry: 'AgTech',
    name: 'Karnott',
    slug: 'karnott',
  },
  {
    homepage: true,
    industry: 'Education',
    name: 'Freeformers',
    slug: 'freeformers',
  },
  {
    homepage: true,
    industry: 'Education',
    name: 'Human Coders',
    slug: 'human-coders',
  },
  { industry: 'Dating', name: 'Abricot', slug: 'abricot' },
  { industry: 'Education', name: 'Talib', slug: 'talib' },
  { industry: 'Cryptocurrency', name: 'Stablehouse', slug: 'stablehouse' },
  {
    homepage: true,
    industry: 'Headless CMS',
    name: 'Contentful',
    slug: 'contentful',
  },
  { homepage: true, industry: 'Education', name: 'Le wagon', slug: 'le-wagon' },
  { homepage: true, industry: 'Media', name: 'Red Bull', slug: 'red-bull' },
  {
    audit: true,
    homepage: true,
    industry: 'Fintech',
    name: 'sunday',
    slug: 'sunday',
  },
  {
    audit: true,
    homepage: true,
    industry: 'FoodTech',
    name: 'Tracktile',
    slug: 'tracktile',
  },
  {
    homepage: true,
    industry: 'Logistics',
    name: 'Ensemble Analytics',
    slug: 'ensemble-analytics',
  },
  {
    audit: true,
    homepage: true,
    industry: 'Logistics',
    name: 'Klareo',
    slug: 'klareo',
  },
  {
    audit: true,
    homepage: true,
    industry: 'AI',
    name: 'Stellar Quantum',
    slug: 'stellar-quantum',
  },
  {
    audit: true,
    homepage: true,
    industry: 'Field Service',
    name: 'Kizeo Forms',
    slug: 'kizeo-forms',
  },
  {
    audit: true,
    homepage: true,
    industry: 'Asset Management',
    name: 'GAC Technology',
    slug: 'gac-technology',
  },
];

export const customers: Customer[] = list.map((customer) => ({
  ...customer,
  logo: `/images/customers/${customer.slug}.svg`,
}));

export const homepageCustomers = customers.filter(
  (customer) => customer.homepage,
);
export const auditCustomers = customers.filter((customer) => customer.audit);

/** Where our customers are based: the markers of the globe on /customers. */
export const customerLocations = [
  // Troy, Michigan
  { label: 'USA', labelSide: 'top-left', latitude: 42.6, longitude: -83.1 },
  // London
  { label: 'UK', labelSide: 'top-left', latitude: 51.5, longitude: -0.1 },
  // Paris
  { label: 'France', labelSide: 'bottom-left', latitude: 48.9, longitude: 2.4 },
  // Berlin
  { label: 'Germany', labelSide: 'top-right', latitude: 52.5, longitude: 13.4 },
] as const;
