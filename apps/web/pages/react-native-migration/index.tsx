import { customers } from '../../content/customers';
import { feedback as allFeedback, Feedback } from '../../content/feedback';
import { Layout } from '../../components/layout';
import {
  Button,
  Container,
  CustomerProps,
  CustomersListHomepage,
  Icon,
  Surface,
  Text,
} from '@weshipit/ui';
import { linksApi } from '../../utils/links';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import Image from 'next/image';
import Head from 'next/head';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';
import { AnimatedIcon } from '@weshipit/ui/icon/animated-icon';
import { BanknotesIcon as AnimatedBanknotesIcon } from '@heroicons-animated/react/banknotes';
import { BoltIcon as AnimatedBoltIcon } from '@heroicons-animated/react/bolt';
import { CheckCircleIcon as AnimatedCheckCircleIcon } from '@heroicons-animated/react/check-circle';
import { ClockIcon as AnimatedClockIcon } from '@heroicons-animated/react/clock';
import { Cog6ToothIcon as AnimatedCog6ToothIcon } from '@heroicons-animated/react/cog-6-tooth';
import { UsersIcon as AnimatedUsersIcon } from '@heroicons-animated/react/users';

interface MigrationProps {
  customers: CustomerProps[];
  feedback: Feedback[];
}

export function getStaticProps() {
  return {
    props: {
      customers,
      feedback: allFeedback.slice(0, 5),
    },
  };
}

export function Migration({ customers, feedback }: MigrationProps) {
  const customerCount = customers.length;
  const startYear = 2017;
  const currentYear = new Date().getFullYear();
  const yearsOfExperience = currentYear - startYear;
  const displayCustomers = customers.slice(0, 4);

  const processSteps = [
    {
      description:
        'We analyze your codebase, identify potential challenges, and create a detailed migration roadmap.',
      title: 'Free Technical Assessment',
    },
    {
      description:
        'We develop a tailored plan that addresses your specific needs and minimizes business disruption.',
      title: 'Custom Migration Strategy',
    },
    {
      description:
        'We migrate your app while your team continues development, ensuring no feature freeze or downtime.',
      title: 'Parallel Development',
    },
    {
      description:
        'Rigorous testing across devices and platforms ensures your app works flawlessly after migration.',
      title: 'Comprehensive Testing',
    },
    {
      description:
        'We train your team on Expo best practices and provide 3 months of post-migration support.',
      title: 'Knowledge Transfer & Support',
    },
  ];

  // Static data for the current FAQs
  const faqData = [
    {
      answer:
        'Most migrations take 2-4 weeks depending on app complexity. We provide a specific timeline after our initial assessment.',
      question: 'How long does the migration typically take?',
    },
    {
      answer:
        'In most cases, performance improves after migration. We optimize your app during the process to ensure it runs smoothly.',
      question: "Will my app's performance be affected?",
    },
    {
      answer:
        'We handle custom native modules by either finding Expo-compatible alternatives or creating custom Expo development builds.',
      question: 'What if we have custom native modules?',
    },
    {
      answer:
        'Yes! Our parallel development approach allows your team to continue working while we handle the migration.',
      question: 'Can we continue development during migration?',
    },
    {
      answer:
        "We offer fixed-price packages based on your app's complexity. After our free assessment, you'll receive a detailed quote with no hidden costs.",
      question: "What's your pricing model?",
    },
    {
      answer:
        "All migrations include 3 months of technical support, knowledge transfer sessions, and documentation to ensure your team's success.",
      question: 'What support do you provide after migration?',
    },
  ];

  // Define JSON-LD Schema for FAQs using static data
  /** @type {import('schema-dts').FAQPage} */
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqData.map((faq) => ({
      '@type': 'Question',
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer, // Use plain text answer
      },
      name: faq.question,
    })),
  };

  return (
    <>
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      </Head>
      <Layout
        seoTitle="Expo Migration Service for React Native"
        ogImageTitle="Expo migration service for React Native apps"
        ogImageKicker="React Native migration"
        seoDescription={
          'Expo migration service for bare and legacy React Native apps: we move you to Expo, development builds and EAS while your team keeps shipping features.'
        }
        withHeader
        navigation={[
          { href: '#benefits', name: 'Benefits' },
          { href: '#process', name: 'Process' },
          { href: '#testimonials', name: 'Success Stories' },
          { href: '#faq', name: 'FAQ' },
        ]}
        withFooter
      >
        <section className="bg-gradient-to-b py-20 md:py-32">
          <Container size="2xl">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <h2 className="text-base/7 font-semibold text-blue-600">
                Trusted by {customerCount}+ Companies
              </h2>
              <Text
                as="h1"
                variant="h1"
                className="text-slate-900 dark:text-white"
              >
                Expo migration service for{' '}
                <span className="text-primary">React Native</span> apps
              </Text>
              <Text variant="p1" className="text-slate-600 dark:text-slate-400">
                Unlock faster development cycles, easier updates, and superior
                performance with our expert migration service.
                <span className="font-medium text-slate-900 dark:text-white">
                  {' '}
                  30% faster development guaranteed.
                </span>
              </Text>
              <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center">
                <Button
                  href={linksApi.cal.ONBOARDING}
                  as="a"
                  isExternalLink
                  withExternalLinkIcon={false}
                  size="xl"
                  className="font-medium"
                >
                  Book a Free Strategy Call{' '}
                  <ArrowRightIcon className="ml-2 h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center gap-4 pt-2 justify-center">
                <div className="flex -space-x-2">
                  {displayCustomers.map((customer) => (
                    <div
                      key={customer.slug}
                      className="h-8 w-8 rounded-full border-2 border-white dark:border-slate-950 bg-slate-300 dark:bg-slate-700 overflow-hidden flex items-center justify-center"
                    >
                      <Image
                        src={customer.logo}
                        alt={customer.name}
                        width={32}
                        height={32}
                        className="object-cover"
                      />
                    </div>
                  ))}
                  {Array.from({
                    length: Math.max(0, 4 - displayCustomers.length),
                  }).map((_, i) => (
                    <div
                      key={`placeholder-${i}`}
                      className="h-8 w-8 rounded-full border-2 border-white dark:border-slate-950 bg-slate-300 dark:bg-slate-700"
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  <span className="font-medium text-slate-900 dark:text-white">
                    Join {customerCount}+ companies
                  </span>{' '}
                  who successfully migrated
                </p>
              </div>
            </div>
          </Container>
        </section>

        <div className="py-16 dark:bg-slate-900">
          <CustomersListHomepage customers={customers} />
        </div>

        <section className="py-16" id="what-we-migrate">
          <Container size="2xl">
            <div className="max-w-3xl mx-auto mb-12 text-center">
              <Text
                variant="h2"
                as="h2"
                className="mb-4 text-slate-900 dark:text-white"
              >
                Two migrations we run every month
              </Text>
            </div>
            <div className="grid gap-8 md:grid-cols-2 max-w-5xl mx-auto">
              <Surface
                className="overflow-hidden border-none"
                radius="2xl"
                elevation="raised"
              >
                <Text as="h3" variant="h5" className="mb-3">
                  Bare React Native to Expo migration
                </Text>
                <p className="text-slate-600 dark:text-slate-400">
                  Your app was created with the React Native CLI and the ios/
                  and android/ folders are edited by hand. We move native
                  changes into config plugins, switch to{' '}
                  <Link
                    href="/react-native-glossary/continuous-native-generation"
                    className="underline underline-offset-2"
                  >
                    Continuous Native Generation
                  </Link>
                  , replace Expo Go with a{' '}
                  <Link
                    href="/react-native-glossary/development-build"
                    className="underline underline-offset-2"
                  >
                    development build
                  </Link>{' '}
                  and set up{' '}
                  <Link
                    href="/react-native-glossary/eas"
                    className="underline underline-offset-2"
                  >
                    EAS
                  </Link>{' '}
                  for builds, store submissions and over-the-air updates.
                </p>
              </Surface>
              <Surface
                className="overflow-hidden border-none"
                radius="2xl"
                elevation="raised"
              >
                <Text as="h3" variant="h5" className="mb-3">
                  Legacy React Native app modernization
                </Text>
                <p className="text-slate-600 dark:text-slate-400">
                  Your app is several React Native versions behind, still on the{' '}
                  <Link
                    href="/react-native-glossary/legacy-vs-new-architecture"
                    className="underline underline-offset-2"
                  >
                    legacy architecture
                  </Link>
                  , and every upgrade breaks a native dependency. We upgrade
                  step by step, replace abandoned libraries, enable the New
                  Architecture and get iOS ready for{' '}
                  <Link
                    href="/react-native-swift-package-manager-migration"
                    className="underline underline-offset-2"
                  >
                    Swift Package Manager
                  </Link>
                  , without a feature freeze.
                </p>
              </Surface>
            </div>
          </Container>
        </section>

        <section className="py-16" id="benefits">
          <Container size="2xl">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-base/7 font-semibold text-blue-600">
                Why Choose Us
              </h2>
              <Text
                variant="h2"
                as="h2"
                className="mb-4 text-slate-900 dark:text-white"
              >
                The Smart Way to Upgrade Your React Native App
              </Text>
              <Text
                variant="p1"
                as="p"
                className="text-slate-600 dark:text-slate-400"
              >
                Our proven migration process delivers tangible benefits from day
                one, with minimal disruption to your team
              </Text>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Surface
                className="overflow-hidden border-none"
                radius="2xl"
                elevation="raised"
              >
                <div className="pt-6">
                  <div className="rounded-full bg-primary/10 p-3 w-fit mb-4">
                    <AnimatedIcon
                      icon={AnimatedCheckCircleIcon}
                      size="lg"
                      tone="primary"
                    />
                  </div>
                  <Text as="h3" variant="h5" className="mb-2">
                    Proven Expertise
                  </Text>
                  <p className="text-slate-600 dark:text-slate-400">
                    With {yearsOfExperience}+ years of specialized experience in
                    React Native and Expo migrations since {startYear}, we've
                    successfully delivered {customerCount}+ projects across
                    multiple industries.
                  </p>
                </div>
              </Surface>

              <Surface
                className="overflow-hidden border-none"
                radius="2xl"
                elevation="raised"
              >
                <div className="pt-6">
                  <div className="rounded-full bg-primary/10 p-3 w-fit mb-4">
                    <AnimatedIcon
                      icon={AnimatedClockIcon}
                      size="lg"
                      tone="primary"
                    />
                  </div>
                  <Text as="h3" variant="h5" className="mb-2">
                    30% Faster Development
                  </Text>
                  <p className="text-slate-600 dark:text-slate-400">
                    Our clients report 30% faster development cycles after
                    migration. We handle the complex technical work so your team
                    can focus on building features that matter.
                  </p>
                </div>
              </Surface>

              <Surface
                className="overflow-hidden border-none"
                radius="2xl"
                elevation="raised"
              >
                <div className="pt-6">
                  <div className="rounded-full bg-primary/10 p-3 w-fit mb-4">
                    <AnimatedIcon
                      icon={AnimatedBoltIcon}
                      size="lg"
                      tone="primary"
                    />
                  </div>
                  <Text as="h3" variant="h5" className="mb-2">
                    Seamless Integration
                  </Text>
                  <p className="text-slate-600 dark:text-slate-400">
                    Your app will work flawlessly with the latest Expo features.
                    We ensure zero downtime during transition with our parallel
                    development approach.
                  </p>
                </div>
              </Surface>

              <Surface
                className="overflow-hidden border-none"
                radius="2xl"
                elevation="raised"
              >
                <div className="pt-6">
                  <div className="rounded-full bg-primary/10 p-3 w-fit mb-4">
                    <AnimatedIcon
                      icon={AnimatedBanknotesIcon}
                      size="lg"
                      tone="primary"
                    />
                  </div>
                  <Text as="h3" variant="h5" className="mb-2">
                    Fixed Pricing Guarantee
                  </Text>
                  <p className="text-slate-600 dark:text-slate-400">
                    No surprises or hidden costs. We provide a clear,
                    transparent budget upfront with our satisfaction guarantee -
                    you only pay when you're completely satisfied.
                  </p>
                </div>
              </Surface>

              <Surface
                className="overflow-hidden border-none"
                radius="2xl"
                elevation="raised"
              >
                <div className="pt-6">
                  <div className="rounded-full bg-primary/10 p-3 w-fit mb-4">
                    <AnimatedIcon
                      icon={AnimatedCog6ToothIcon}
                      size="lg"
                      tone="primary"
                    />
                  </div>
                  <Text as="h3" variant="h5" className="mb-2">
                    Tailored Migration Plan
                  </Text>
                  <p className="text-slate-600 dark:text-slate-400">
                    Every app is unique. We create custom migration strategies
                    based on your specific needs, codebase complexity, and
                    business requirements.
                  </p>
                </div>
              </Surface>

              <Surface
                className="overflow-hidden border-none"
                radius="2xl"
                elevation="raised"
              >
                <div className="pt-6">
                  <div className="rounded-full bg-primary/10 p-3 w-fit mb-4">
                    <AnimatedIcon
                      icon={AnimatedUsersIcon}
                      size="lg"
                      tone="primary"
                    />
                  </div>
                  <Text as="h3" variant="h5" className="mb-2">
                    Comprehensive Support
                  </Text>
                  <p className="text-slate-600 dark:text-slate-400">
                    Our relationship doesn't end after migration. We provide 3
                    months of post-migration support to ensure your team is
                    fully equipped to leverage Expo's capabilities.
                  </p>
                </div>
              </Surface>
            </div>
          </Container>
        </section>
        <section
          className="my-0 py-20 bg-slate-50 dark:bg-slate-900"
          id="process"
        >
          <Container size="2xl">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-base/7 font-semibold text-blue-600">
                Our Process
              </h2>
              <Text
                variant="h2"
                as="h2"
                className="mb-4 text-slate-900 dark:text-white"
              >
                How We Transform Your App
              </Text>
              <Text
                variant="p1"
                as="p"
                className="text-slate-600 dark:text-slate-400"
              >
                Our battle-tested migration process ensures a smooth transition
                with minimal disruption
              </Text>
            </div>

            <div className="max-w-2xl mx-auto space-y-8">
              {processSteps.map((step, index) => (
                <div className="flex gap-4" key={index}>
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <Text as="h3" variant="h5" className="mb-2">
                      {step.title}
                    </Text>
                    <p className="text-slate-600 dark:text-slate-400">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </section>
        <section id="testimonials" className="my-0 py-20 ">
          <Container size="2xl">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-base/7 font-semibold text-blue-600">
                Success Stories
              </h2>
              <Text
                variant="h2"
                as="h2"
                className="mb-4 text-slate-900 dark:text-white"
              >
                What Our Clients Say
              </Text>
              <Text
                variant="p1"
                as="p"
                className="text-slate-600 dark:text-slate-400"
              >
                Don't just take our word for it - hear from companies who've
                successfully made the switch
              </Text>
            </div>

            {/* Container for testimonials - modify for horizontal scroll */}
            <div className="flex overflow-x-auto gap-8 pb-4 justify-start">
              {feedback.map((item) => (
                <Surface
                  key={item.id}
                  //
                  // Adjust card width for horizontal layout
                  className="overflow-hidden border-none max-w-md min-w-[350px]"
                  radius="2xl"
                  elevation="raised"
                >
                  <div className="pt-6 flex flex-col h-full">
                    <div className="flex items-center gap-1 mb-4">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Icon key={i} icon={StarIconSolid} tone="highlight" />
                      ))}
                    </div>
                    <div className="prose prose-slate dark:prose-invert text-slate-600 dark:text-slate-400 mb-6 flex-grow">
                      <ReactMarkdown>{item.data.review}</ReactMarkdown>
                    </div>
                    <div className="flex items-center gap-4 mt-auto pt-4 border-t border-slate-200 dark:border-slate-800">
                      {item.data.avatar && (
                        <Image
                          src={item.data.avatar.url}
                          width={48}
                          height={48}
                          className="h-12 w-12 rounded-full bg-slate-200 dark:bg-slate-700 object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                          alt={item.data.avatar.alt || item.data.full_name}
                        />
                      )}
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {item.data.full_name}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {item.data.job_title}, {item.data.company}
                        </p>
                      </div>
                    </div>
                  </div>
                </Surface>
              ))}
            </div>
          </Container>
        </section>
        <section className="my-0 py-20 bg-white dark:bg-slate-900">
          <Container size="2xl">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <Text variant="h2" as="h2" className="text-black dark:text-white">
                Ready to Supercharge Your React Native App?
              </Text>
              <Text variant="p1" as="p" className="text-black dark:text-white">
                Book a free strategy call to discuss your migration needs and
                get a custom plan.
              </Text>
              <div className="flex justify-center pt-4">
                <Button
                  size="xxl"
                  variant="outline"
                  href={linksApi.cal.ONBOARDING}
                  as="a"
                  isExternalLink
                  withExternalLinkIcon={false}
                  className="font-medium text-base bg-white text-primary hover:bg-slate-100"
                >
                  Book Your Free Strategy Call
                </Button>
              </div>
              <p className="text-sm text-black dark:text-white/80 pt-4">
                No commitment required. 30-minute consultation with our
                migration experts.
              </p>
            </div>
          </Container>
        </section>
        <section id="faq" className="my-0 py-20">
          <Container size="2xl">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-base/7 font-semibold text-blue-600">FAQ</h2>
              <Text
                variant="h2"
                as="h2"
                className="mb-4 text-slate-900 dark:text-white"
              >
                Common Questions
              </Text>
              <Text
                variant="p1"
                as="p"
                className="text-slate-600 dark:text-slate-400"
              >
                Everything you need to know about our React Native to Expo
                migration service
              </Text>
            </div>
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {faqData.map((faq, index) => (
                <div key={index}>
                  <Text as="h3" variant="h5" className="mb-2">
                    {faq.question}
                  </Text>
                  <p className="text-slate-600 dark:text-slate-400">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </Container>
          <div className="m-auto max-w-4xl py-8 lg:py-24">
            <Surface
              className="overflow-hidden my-24 flex flex-col items-center justify-center gap-8 text-center"
              padding="xl"
              radius="2xl"
              variant="primary"
              gradient
            >
              <Text
                variant="h3"
                as="h2"
                className="bg-gradient-to-b from-white to-white/75 bg-clip-text font-bold text-transparent drop-shadow"
              >
                Ready to Migrate?
              </Text>
              <Text
                variant="p1"
                as="p"
                className="max-w-md bg-gradient-to-b from-white to-white/75 bg-clip-text font-medium tracking-tight text-transparent drop-shadow"
              >
                Get expert advice on your migration path.
                <br />
                No commitment required.
              </Text>
              <Button
                size="xxl"
                href={linksApi.cal.ONBOARDING}
                as="a"
                isExternalLink
                withExternalLinkIcon={false}
                variant="outline"
                className="font-medium text-base bg-white text-primary hover:bg-slate-100"
              >
                Book your free strategy call
              </Button>
            </Surface>
          </div>
        </section>
      </Layout>
    </>
  );
}

export default Migration;
