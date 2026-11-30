'use client';

import { Button } from '@weshipit/ui/button/button';
import { LinkButton } from '@weshipit/ui/button/link-button';
import { Card } from '@weshipit/ui/card/card';
import { FadeIn, FadeInStagger } from '@weshipit/ui/fade-in/fade-in';
import { Text } from '@weshipit/ui/text/text';
import { ArrowPathIcon } from '@heroicons/react/20/solid';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/16/solid';
import clsx from 'clsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DUO_ANSWERS,
  DUO_ZONES,
  encodeZones,
  IPHONE_DUO_READINESS as AUDIT,
  QA_RATIO,
  twoPaneDays,
} from '../utils/audits/iphone-duo';
import type { Check } from '../utils/audits/types';
import { IphoneDuoIllustration } from './iphone-duo-illustration';
import { SelfAuditReportForm } from './self-audit-report-form';

const CAL_LINK = 'https://cal.com/davidl/weshipit-onboarding';
/** The wizard: the app's size first, then one step per Category. */
const STEPS = [
  { key: 'app', label: 'Your app' },
  ...AUDIT.categories.map(({ key, label }) => ({ key, label })),
];

function verdictTone(score: number): string {
  if (score >= 80) return 'text-green-600 dark:text-green-400';
  if (score >= 50) return 'text-blue-600 dark:text-blue-400';
  return 'text-amber-600 dark:text-amber-400';
}

interface IphoneDuoReadinessProps {
  headingAs?: 'h1' | 'h2';
}

export function IphoneDuoReadiness({
  headingAs = 'h2',
}: IphoneDuoReadinessProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [screens, setScreens] = useState(25);
  const [devs, setDevs] = useState(2);
  const [showResults, setShowResults] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const screensRef = useRef<HTMLInputElement>(null);
  const devsRef = useRef<HTMLInputElement>(null);

  // The sliders work before the page hydrates: a visitor who drags one in
  // that window moves the native thumb, but React never sees it. Read what
  // the DOM holds once React takes over, so the label and estimate match.
  useEffect(() => {
    if (screensRef.current) setScreens(Number(screensRef.current.value));
    if (devsRef.current) setDevs(Number(devsRef.current.value));
  }, []);
  const hasMoved = useRef(false);

  // Each step and the results have their own height: bring the top of the
  // section back into view, or the visitor stays scrolled past it.
  useEffect(() => {
    if (!hasMoved.current) {
      hasMoved.current = true;
      return;
    }
    const section = sectionRef.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY - 96;
    if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top) });
  }, [showResults, currentStep]);

  const result = useMemo(() => {
    let penalty = 0;
    let fixDays = 0;
    const zonePenalty: Record<string, number> = {};
    const gaps: { check: Check; penalty: number }[] = [];

    for (const category of AUDIT.categories) {
      zonePenalty[category.key] = 0;
      for (const check of category.checks) {
        const index = answers[check.id];
        if (index === undefined) continue;
        const answer = DUO_ANSWERS[check.id].answers[index];
        penalty += answer.penalty;
        zonePenalty[category.key] += answer.penalty;
        fixDays += answer.days(screens);
        if (answer.penalty > 0 && answer.gap !== false) {
          gaps.push({ check, penalty: answer.penalty });
        }
      }
    }

    const score = Math.max(0, Math.round(100 - penalty));
    const totalDays = Math.ceil(fixDays * (1 + QA_RATIO));

    // Two panes are an optional investment, priced apart from the fixes.
    const twoPane = answers.f3;
    const twoPaneTotal =
      twoPane === undefined || twoPane === 0 ? 0 : twoPaneDays(screens);

    // Every Gap is a No: the Report lists the fix, never "Verify".
    const encodedGaps = gaps.map(({ check }) => `${check.id}:n`).join(',');

    return {
      encodedGaps,
      score,
      totalDays,
      twoPaneTotal,
      zonePenalty,
    };
  }, [answers, screens]);

  const verdict = AUDIT.getVerdict(result.score);
  const tone = verdictTone(result.score);

  const handleReset = () => {
    setAnswers({});
    setCurrentStep(0);
    setShowResults(false);
  };

  if (showResults) {
    return (
      <section ref={sectionRef} aria-labelledby="duo-result-title">
        <Button variant="outline" size="lg" onClick={handleReset}>
          <ArrowPathIcon className="-ml-0.5 mr-2 size-4" aria-hidden="true" />
          {AUDIT.page.resetLabel}
        </Button>

        <FadeInStagger faster>
          <FadeIn>
            <Card size="lg" className="mt-6">
              <div className="flex flex-col items-center gap-8 text-center md:flex-row md:text-left">
                <Text
                  as="p"
                  variant="h2"
                  className={clsx('whitespace-nowrap', tone)}
                >
                  {result.score}
                  <span className="text-2xl text-slate-400">/100</span>
                </Text>
                <div>
                  <Text
                    as="h3"
                    variant="c2"
                    className={clsx('uppercase tracking-wide', tone)}
                    id="duo-result-title"
                  >
                    {verdict.label}
                  </Text>
                  <Text
                    as="p"
                    variant="p2"
                    className="mt-2 text-slate-600 dark:text-slate-300"
                  >
                    {verdict.text}
                  </Text>
                </div>
              </div>
            </Card>
          </FadeIn>

          <FadeIn>
            <SelfAuditReportForm
              audit={AUDIT}
              score={result.score}
              gaps={result.encodedGaps}
              extraMeta={{
                days: result.totalDays,
                devs,
                screens,
                two_pane: result.twoPaneTotal,
                zones: encodeZones(result.zonePenalty),
              }}
              submitLabel="Email me my estimate"
            />
          </FadeIn>

          <FadeIn>
            <Card
              size="lg"
              className="mt-8 flex flex-col items-center gap-6 text-center"
              variant="gradient-blue"
            >
              <Text as="h3" variant="h4" className="text-white">
                Rather do it with us?
              </Text>
              <Text as="p" variant="p2" className="max-w-xl text-white">
                Thirty minutes to go through your screens and decide what goes
                into the next sprint.
              </Text>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <LinkButton
                  href={CAL_LINK}
                  variant="outline"
                  size="xl"
                  isExternalLink
                >
                  Book a call
                </LinkButton>
                <LinkButton
                  href={AUDIT.page.cta.href}
                  variant="outline"
                  size="xl"
                >
                  {AUDIT.page.cta.label}
                </LinkButton>
              </div>
            </Card>
          </FadeIn>
        </FadeInStagger>
      </section>
    );
  }

  const step = STEPS[currentStep];
  const category = AUDIT.categories[currentStep - 1];
  const isLastStep = currentStep === STEPS.length - 1;
  const stepAnswered = category
    ? category.checks.filter((check) => answers[check.id] !== undefined).length
    : 0;
  const canContinue = !category || stepAnswered === category.checks.length;
  const sliderClassName = 'mt-3 h-11 w-full accent-blue-600';
  const sliderLabelClassName =
    'block text-sm font-medium text-slate-700 dark:text-slate-300';

  return (
    <section ref={sectionRef} aria-labelledby="duo-form-title">
      <Text tone="primary" as="p" variant="eyebrow">
        {AUDIT.page.eyebrow}
      </Text>
      <Text as={headingAs} variant="h3" className="mt-2" id="duo-form-title">
        {AUDIT.page.title}
      </Text>
      <Text
        as="p"
        variant="p2"
        className="mt-4 max-w-3xl text-slate-600 dark:text-slate-300"
      >
        {AUDIT.page.intro}
      </Text>

      <div className="mt-8 flex gap-1.5" aria-hidden="true">
        {STEPS.map(({ key }, index) => (
          <div
            key={key}
            className={clsx(
              'h-1 flex-1 rounded-full transition-colors duration-300 ease-out',
              index < currentStep && 'bg-green-500',
              index === currentStep && 'bg-blue-600',
              index > currentStep && 'bg-slate-200 dark:bg-slate-700',
            )}
          />
        ))}
      </div>
      <div className="mt-3 flex justify-between text-xs font-medium uppercase tracking-wide text-slate-400">
        <span className="tabular-nums">
          Step {currentStep + 1}/{STEPS.length} · {step.label}
        </span>
        {category && (
          <span className="hidden tabular-nums sm:block">
            {stepAnswered} / {category.checks.length} answered
          </span>
        )}
      </div>

      <Card className="mt-6 !p-0" size="sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <Text as="h3" variant="h6">
            <span className="mr-3 text-blue-600 dark:text-blue-400">
              0{currentStep + 1}
            </span>
            {step.label}
          </Text>
          {category && (
            <Text
              as="span"
              variant="c2"
              className="text-slate-400 tabular-nums"
            >
              {stepAnswered}/{category.checks.length}
            </Text>
          )}
        </div>

        {category ? (
          <>
            <div className="border-b border-slate-200 bg-slate-50 px-6 py-6 dark:border-slate-800 dark:bg-slate-950/40">
              <IphoneDuoIllustration
                key={category.key}
                area={category.key}
                label={DUO_ZONES[category.key].summary}
              />
            </div>
            {category.checks.map((check) => {
              const question = DUO_ANSWERS[check.id];
              return (
                <fieldset
                  key={check.id}
                  className="border-b border-slate-200 px-6 py-5 last:border-b-0 dark:border-slate-800"
                >
                  <legend className="float-left w-full text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {check.text}
                  </legend>
                  <p className="clear-left pt-1 text-xs text-slate-500 dark:text-slate-400">
                    {question.help}
                  </p>
                  <div className="mt-4 grid gap-2 lg:grid-cols-3">
                    {question.answers.map((answer, answerIndex) => {
                      const isActive = answers[check.id] === answerIndex;
                      return (
                        <button
                          key={answer.label}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() =>
                            setAnswers((previous) => ({
                              ...previous,
                              [check.id]: answerIndex,
                            }))
                          }
                          className={clsx(
                            'flex min-h-11 items-center justify-between gap-3 rounded-md px-4 py-2.5 text-left text-sm transition-[color,background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.99] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
                            isActive
                              ? 'bg-blue-600 font-semibold text-white'
                              : 'text-slate-600 ring-1 ring-inset ring-slate-300 hover:ring-blue-500 dark:text-slate-300 dark:ring-slate-700',
                          )}
                        >
                          {answer.label}
                          {isActive && (
                            <span aria-hidden="true" className="shrink-0">
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </>
        ) : (
          <div className="grid gap-8 px-6 py-6 sm:grid-cols-2">
            <Text
              as="p"
              variant="c2"
              className="text-slate-500 sm:col-span-2 dark:text-slate-400"
            >
              The effort estimate scales with the size of your app and team.
            </Text>
            <div>
              <label htmlFor="duo-screens" className={sliderLabelClassName}>
                Number of screens: <strong>{screens}</strong>
              </label>
              <input
                id="duo-screens"
                // Firefox would restore the last position on reload.
                autoComplete="off"
                ref={screensRef}
                type="range"
                min={5}
                max={120}
                step={5}
                value={screens}
                onChange={(event) => setScreens(Number(event.target.value))}
                className={sliderClassName}
              />
            </div>
            <div>
              <label htmlFor="duo-devs" className={sliderLabelClassName}>
                Mobile developers: <strong>{devs}</strong>
              </label>
              <input
                id="duo-devs"
                // Firefox would restore the last position on reload.
                autoComplete="off"
                ref={devsRef}
                type="range"
                min={1}
                max={12}
                step={1}
                value={devs}
                onChange={(event) => setDevs(Number(event.target.value))}
                className={sliderClassName}
              />
            </div>
          </div>
        )}
      </Card>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <Button
          variant="outline"
          size="lg"
          disabled={currentStep === 0}
          onClick={() => setCurrentStep(currentStep - 1)}
        >
          <ArrowLeftIcon className="-ml-0.5 mr-2 size-4" aria-hidden="true" />
          Previous
        </Button>
        <Button
          variant="primary"
          size="lg"
          className="group"
          disabled={!canContinue}
          onClick={() =>
            isLastStep ? setShowResults(true) : setCurrentStep(currentStep + 1)
          }
        >
          {isLastStep ? (
            'See my score'
          ) : (
            <>
              Next: {STEPS[currentStep + 1].label}
              <ArrowRightIcon
                className="-mr-0.5 ml-2 size-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </>
          )}
        </Button>
      </div>
    </section>
  );
}

export default IphoneDuoReadiness;
