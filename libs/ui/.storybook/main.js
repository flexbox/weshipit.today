import rootMain from '../../../.storybook/main.js';

export default {
  ...rootMain,

  addons: [
    ...rootMain.addons,
    // https://github.com/nrwl/nx/issues/16629
    // eslint-disable-next-line storybook/no-uninstalled-addons
    '@nx/react/plugins/storybook',
  ],

  // Serves apps/web/public so local images (e.g. /images/logos) render.
  // ./public comes last so its favicon (a blueprint of the logo) wins over
  // the site's favicon.
  staticDirs: ['../../../apps/web/public', './public'],

  stories: [
    ...rootMain.stories,
    '../src/lib/**/*.stories.@(js|jsx|ts|tsx)',
    // The site's animated figures (Animations category) live with the app.
    '../../../apps/web/components/**/*.stories.@(ts|tsx)',
  ],
};
