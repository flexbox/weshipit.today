import { addons } from 'storybook/manager-api';
import { osTheme } from './os-theme';

addons.setConfig({ theme: osTheme() });
