import React, { FormEvent, useState } from 'react';
import PrimaryButton from '~/components/Button/PrimaryButton';
import {
  fieldClassName,
  RatingField,
  ratingScale,
} from '~/components/Form/RatingField';
import { TextField } from '~/components/Form/TextField';
import { supabase } from '~/lib/supabase';

const NAME_MAX_LENGTH = 200;
const TEXT_MAX_LENGTH = 5000;
// Standard NPS scale: 0–6 detractors, 7–8 passives, 9–10 promoters.
const SCORES = ratingScale(0, 10);

type NpsSource = 'workshop' | 'client';

interface AnswerFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
}

const AnswerField = ({ label, name, onChange, value }: AnswerFieldProps) => (
  <TextField label={label}>
    <textarea
      name={name}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      maxLength={TEXT_MAX_LENGTH}
      rows={3}
      required
      className={fieldClassName}
    />
  </TextField>
);

export const NpsForm = ({ source }: { source: NpsSource }) => {
  const [fullName, setFullName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [likedMost, setLikedMost] = useState('');
  const [likedLeast, setLikedLeast] = useState('');
  const [expectations, setExpectations] = useState('');
  const [improvement, setImprovement] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || score === null) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const { error } = await supabase.from('nps').insert({
      company: company.trim() || null,
      expectations: expectations.trim(),
      full_name: fullName.trim(),
      improvement: improvement.trim(),
      job_title: jobTitle.trim() || null,
      liked_least: likedLeast.trim(),
      liked_most: likedMost.trim(),
      score,
      source,
    });

    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }
    setIsSent(true);
  }

  if (isSent) {
    return (
      <div role="status" className="py-8 text-center">
        <p className="text-4xl" aria-hidden="true">
          🙏
        </p>
        <h2 className="mt-4 text-2xl font-bold">Thanks for your feedback!</h2>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          I read every answer to improve the next one.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField
        label="What is your full name?"
        hint="Example: David Leuliette"
      >
        <input
          type="text"
          name="full_name"
          autoComplete="name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          maxLength={NAME_MAX_LENGTH}
          required
          className={fieldClassName}
        />
      </TextField>

      <TextField label="Job title" hint="Example: Freelance Developer" optional>
        <input
          type="text"
          name="job_title"
          autoComplete="organization-title"
          value={jobTitle}
          onChange={(event) => setJobTitle(event.target.value)}
          maxLength={NAME_MAX_LENGTH}
          className={fieldClassName}
        />
      </TextField>

      <TextField label="Company" hint="Example: Facebook" optional>
        <input
          type="text"
          name="company"
          autoComplete="organization"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          maxLength={NAME_MAX_LENGTH}
          className={fieldClassName}
        />
      </TextField>

      <RatingField
        label="How likely are you to recommend the bootcamp to a friend or colleague?"
        hint="0 = not at all likely, 10 = extremely likely"
        name="score"
        ratings={SCORES}
        value={score}
        onChange={setScore}
      />

      <AnswerField
        label="With David, what did you like the most?"
        name="liked_most"
        value={likedMost}
        onChange={setLikedMost}
      />

      <AnswerField
        label="With David, what did you like the least?"
        name="liked_least"
        value={likedLeast}
        onChange={setLikedLeast}
      />

      <AnswerField
        label="Do you feel more confident with your expectations?"
        name="expectations"
        value={expectations}
        onChange={setExpectations}
      />

      <AnswerField
        label="What is one change that would improve your experience?"
        name="improvement"
        value={improvement}
        onChange={setImprovement}
      />

      {errorMessage && (
        <p role="alert" className="mt-4 text-red-600 dark:text-red-400">
          {errorMessage}
        </p>
      )}

      <div className="mt-8">
        <PrimaryButton type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send feedback'}
        </PrimaryButton>
      </div>
    </form>
  );
};

export const WorkshopFeedbackCard = () => (
  <div className="mx-auto max-w-xl rounded-lg bg-white p-6 text-gray-900 shadow-sm sm:p-10 dark:border dark:border-gray-800 dark:bg-gray-950 dark:text-gray-100">
    <h1 className="text-2xl font-bold">How was the workshop?</h1>
    <p className="mt-2 text-gray-600 dark:text-gray-400">
      Thanks for your participation. I always try to improve what I do and your
      feedback is important to me.
    </p>
    <NpsForm source="workshop" />
  </div>
);
