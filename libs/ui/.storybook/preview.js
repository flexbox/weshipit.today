import './tailwind-imports.css';
import { osTheme } from './os-theme';

export const tags = ['autodocs'];

export const parameters = {
  // Docs pages follow the OS scheme too, so they match the stories.
  docs: { theme: osTheme() },
  options: {
    // Categories and stories A to Z, case-insensitive, so a new story never
    // needs a manual position.
    storySort: { method: 'alphabetical' },
  },
};
