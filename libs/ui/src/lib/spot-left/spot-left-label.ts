export type SpotLeftLang = 'en' | 'fr';

const monthFormatters = {
  en: new Intl.DateTimeFormat('en-US', { month: 'long' }),
  fr: new Intl.DateTimeFormat('fr-FR', { month: 'long' }),
};

/** Name of the month after `today`'s month, in local time. */
export function nextMonthName(lang: SpotLeftLang, today: Date = new Date()) {
  // Day 1, so a 31st does not overflow past the next month.
  return monthFormatters[lang].format(
    new Date(today.getFullYear(), today.getMonth() + 1, 1),
  );
}

/** Text of the SpotLeft badge. */
export function spotLeftLabel(
  spotsLeft: number,
  monthName: string,
  lang: SpotLeftLang,
) {
  if (spotsLeft <= 0) {
    return lang === 'fr'
      ? `Complet pour ${monthName}`
      : `Fully booked for ${monthName}`;
  }
  return lang === 'fr'
    ? `${spotsLeft} place${spotsLeft > 1 ? 's' : ''} disponible${spotsLeft > 1 ? 's' : ''} en ${monthName} ✨`
    : `${spotsLeft} spot${spotsLeft > 1 ? 's' : ''} left in ${monthName} ✨`;
}
