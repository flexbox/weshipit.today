import {
  Button,
  FadeIn,
  FadeInStagger,
  LinkButton,
  Surface,
  Text,
} from '@weshipit/ui';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/16/solid';
import clsx from 'clsx';
import { useState } from 'react';
import { ANSWER_VALUES, encodeGaps } from '../utils/audits/answers';
import type { Category, SelfAudit } from '../utils/audits/types';
import {
  SELF_AUDIT_LABELS,
  SelfAuditReportForm,
} from './self-audit-report-form';

interface SelfAuditQuizProps {
  audit: SelfAudit;
  headingAs?: 'h1' | 'h2';
}

/**
 * The quiz page of any Self-Audit: Categories one step at a time, the Score
 * and Verdict, then the form that sends the Report. Everything it shows
 * comes from the Self-Audit's file in utils/audits.
 */
export function SelfAuditQuiz({ audit, headingAs = 'h2' }: SelfAuditQuizProps) {
  const { categories: CATEGORIES, page } = audit;
  const TOTAL_CHECKS = CATEGORIES.reduce(
    (sum, category) => sum + category.checks.length,
    0,
  );
  const titleId = `${audit.id}-title`;
  const labels = SELF_AUDIT_LABELS[audit.locale];
  const answerOptions = [
    { label: labels.answers.no, value: ANSWER_VALUES.no },
    { label: labels.answers.unknown, value: ANSWER_VALUES.unknown },
    { label: labels.answers.yes, value: ANSWER_VALUES.yes },
  ];
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentStep, setCurrentStep] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const categoryScore = (category: Category) => {
    let sum = 0;
    let answered = 0;
    for (const check of category.checks) {
      const value = answers[check.id];
      if (value !== undefined) {
        sum += value;
        answered += 1;
      }
    }
    return { answered, sum, total: category.checks.length };
  };

  const currentCategory = CATEGORIES[currentStep];
  const currentScore = categoryScore(currentCategory);
  const isLastStep = currentStep === CATEGORIES.length - 1;

  const totalSum = Object.values(answers).reduce(
    (sum, value) => sum + value,
    0,
  );
  const scorePct = Math.round((totalSum / TOTAL_CHECKS) * 100);
  const verdict = audit.getVerdict(scorePct);

  const handleAnswer = (checkId: string, value: number) => {
    setAnswers((prev) => ({ ...prev, [checkId]: value }));
  };

  const handleNext = () => {
    if (isLastStep) {
      setShowResults(true);
    } else {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCurrentStep(0);
    setShowResults(false);
  };

  if (showResults) {
    return (
      <section aria-labelledby={titleId}>
        <Button variant="outline" size="lg" onClick={handleReset}>
          <ArrowLeftIcon className="-ml-0.5 mr-2 size-4" aria-hidden="true" />
          {page.resetLabel}
        </Button>

        <FadeInStagger faster>
          <FadeIn>
            <Surface className="overflow-hidden mt-6" padding="lg" radius="3xl">
              <div className="flex flex-col items-center gap-8 text-center md:flex-row md:text-left">
                <Text
                  as="p"
                  variant="h2"
                  className="whitespace-nowrap text-green-600 dark:text-green-400"
                >
                  {scorePct}
                  <span className="text-2xl text-slate-400">/100</span>
                </Text>
                <div>
                  <Text tone="primary" as="h3" variant="eyebrow">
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
            </Surface>
          </FadeIn>

          <FadeIn>
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {CATEGORIES.map((category) => {
                const score = categoryScore(category);
                const catPct = Math.round((score.sum / score.total) * 100);
                return (
                  <Surface
                    key={category.key}
                    radius="3xl"
                    className="overflow-hidden"
                  >
                    <Text tone="muted" as="p" variant="eyebrow">
                      {category.label}
                    </Text>
                    <Text tone="primary" as="p" variant="h5" className="mt-2">
                      {catPct}%
                    </Text>
                    <div className="mt-3 h-1 rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className="h-1 rounded-full bg-green-500"
                        style={{ width: `${catPct}%` }}
                      />
                    </div>
                  </Surface>
                );
              })}
            </div>
          </FadeIn>

          <FadeIn>
            <SelfAuditReportForm
              audit={audit}
              score={scorePct}
              gaps={encodeGaps(audit, answers)}
            />
          </FadeIn>

          <FadeIn>
            <div className="mt-10 text-center">
              <Text
                as="p"
                variant="p2"
                className="text-slate-600 dark:text-slate-300"
              >
                {page.cta.text}
              </Text>
              <LinkButton
                href={page.cta.href}
                variant="outline"
                size="xl"
                className="group mt-4"
              >
                {page.cta.label}
                <ArrowRightIcon
                  className="-mr-0.5 ml-2 size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </LinkButton>
            </div>
          </FadeIn>
        </FadeInStagger>
      </section>
    );
  }

  return (
    <section aria-labelledby={titleId}>
      <Text tone="primary" as="p" variant="eyebrow">
        {page.eyebrow}
      </Text>
      <Text as={headingAs} variant="h3" className="mt-2" id={titleId}>
        {page.title}
      </Text>
      <Text
        as="p"
        variant="p2"
        className="mt-4 max-w-3xl text-slate-600 dark:text-slate-300"
      >
        {page.intro}
      </Text>

      <div className="mt-8 flex gap-1.5" aria-hidden="true">
        {CATEGORIES.map((category, index) => (
          <div
            key={category.key}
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
          {labels.step} {currentStep + 1}/{CATEGORIES.length} ·{' '}
          {currentCategory.label}
        </span>
        <span className="hidden tabular-nums sm:block">
          {currentScore.answered} / {currentScore.total} {labels.answered}
        </span>
      </div>

      <Surface className="overflow-hidden mt-6 !p-0" padding="sm" radius="2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <Text as="h3" variant="h6">
            <span className="mr-3 text-blue-600 dark:text-blue-400">
              0{currentStep + 1}
            </span>
            {currentCategory.label}
          </Text>
          <Text as="span" variant="c2" className="text-slate-400 tabular-nums">
            {currentScore.sum % 1 === 0
              ? currentScore.sum
              : currentScore.sum.toFixed(1)}
            /{currentScore.total}
          </Text>
        </div>

        {currentCategory.checks.map((check) => (
          <div
            key={check.id}
            className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-5 last:border-b-0 dark:border-slate-800"
          >
            <p className="m-0 max-w-xl text-sm text-slate-700 dark:text-slate-300">
              {check.text}
            </p>
            <div className="flex shrink-0 gap-2">
              {answerOptions.map((option) => {
                const isActive = answers[check.id] === option.value;
                return (
                  <button
                    key={option.label}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleAnswer(check.id, option.value)}
                    className={clsx(
                      'min-h-11 rounded-md border border-transparent px-3.5 py-2 text-xs font-semibold uppercase tracking-wide transition-[color,background-color,box-shadow,transform] duration-150 ease-out active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
                      !isActive &&
                        'text-slate-500 ring-1 ring-inset ring-slate-300 hover:ring-blue-500 dark:text-slate-400 dark:ring-slate-700',
                      isActive &&
                        option.value === 1 &&
                        'bg-green-600 text-white',
                      isActive &&
                        option.value === 0.5 &&
                        'bg-blue-600 text-white',
                      isActive && option.value === 0 && 'bg-red-600 text-white',
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </Surface>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <Button
          variant="outline"
          size="lg"
          disabled={currentStep === 0}
          onClick={() => setCurrentStep(currentStep - 1)}
        >
          <ArrowLeftIcon className="-ml-0.5 mr-2 size-4" aria-hidden="true" />
          {labels.previous}
        </Button>
        <Button
          variant="primary"
          size="lg"
          className="group"
          disabled={currentScore.answered < currentScore.total}
          onClick={handleNext}
        >
          {isLastStep ? (
            labels.seeScore
          ) : (
            <>
              {labels.next} {CATEGORIES[currentStep + 1].label}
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

export default SelfAuditQuiz;
