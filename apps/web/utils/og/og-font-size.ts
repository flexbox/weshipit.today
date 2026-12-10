/**
 * Title font size of the /api/og template. Slack, iMessage and others crop a
 * 560px square from the center of the 1200×630 image, so longer titles get a
 * smaller size to stay inside it.
 */
export const fontSizeFor = (title: string): number => {
  if (title.length <= 20) return 80;
  if (title.length <= 40) return 64;
  if (title.length <= 70) return 52;
  if (title.length <= 110) return 42;
  return 34;
};
