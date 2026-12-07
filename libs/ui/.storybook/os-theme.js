import { themes } from 'storybook/theming';

/**
 * Storybook's own chrome (sidebar, docs pages) follows the OS colour scheme,
 * like the components do (Tailwind `dark:` and the theme tokens switch on
 * `prefers-color-scheme`). Without this, a dark-mode story renders its dark
 * page background as a black box on a white docs page.
 */
export const osTheme = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-color-scheme: dark)').matches
    ? themes.dark
    : themes.light;
