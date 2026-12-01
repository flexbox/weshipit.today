import { Layout } from '../components/layout';
import { customerLocations, customers } from '../content/customers';
import { getCaseStudySlugs } from '../utils/case-studies';
import {
  CustomerProps,
  CustomersList,
  GlobeSchematic,
  Prose,
} from '@weshipit/ui';
import { linksApi } from '../utils/links';

interface CustomersPageProps {
  customers: CustomerProps[];
}

export default function CustomersPage({ customers }: CustomersPageProps) {
  return (
    <Layout
      withContainer
      withFooter
      seoTitle="React Native Client Success Stories"
      seoDescription="Companies that shipped faster with weshipit.today — see how we helped funded startups and scale-ups build, improve, and maintain their React Native apps."
      ogImageTitle="weshipit.today success stories"
      withHeader
      callToActionLink={{
        href: 'https://github.com/flexbox/weshipit.today',
        isExternalLink: true,
        name: 'Star us on GitHub',
      }}
      callToActionButton={{ href: '/', name: 'Work with us' }}
    >
      <div className="grid items-center gap-x-12 gap-y-4 py-12 lg:grid-cols-2">
        <Prose variant="slate">
          <h1>Trusted by ambitious teams worldwide</h1>
          <p>
            We help <strong>ambitious teams do amazing things</strong>. Over the
            last decades we’ve guided more than {customers.length} companies to
            winning products, impactful designs and right answers.
          </p>
          <h2>Global expertise</h2>
          <p>
            Over the years, we have had the good fortune to work on{' '}
            <code>React / React Native development</code> and design projects
            for clients from a wide range of industries and locations. Our
            clients have come from Paris France, London UK, Bruxelles Belgium,
            Troy Michigan USA, Hamilton Bermuda, Berlin Germany, and beyond to
            seek our expertise.
          </p>
        </Prose>
        <GlobeSchematic
          className="mx-auto max-w-[480px] text-primary dark:text-blue-400"
          locations={customerLocations}
          title="Globe that spins, with a marker on each country where our customers are based: France, the UK, Germany and the USA"
        />
      </div>

      <div className="mb-24">
        <CustomersList
          customers={customers}
          hrefOnboarding={linksApi.notion.CUSTOMER_CRM_FORM}
        />
      </div>
    </Layout>
  );
}

// A customer with a file in `content/customers` links to its case study.
export function getStaticProps() {
  const caseStudies = getCaseStudySlugs();
  return {
    props: {
      customers: customers.map((customer) =>
        caseStudies.includes(customer.slug)
          ? { ...customer, href: `/customers/${customer.slug}` }
          : customer,
      ),
    },
  };
}
