import { StoryFn, Meta } from '@storybook/react';
import { AvatarAvenger } from './avatar-avengers';

export default {
  component: AvatarAvenger,
  title: 'AvatarAvenger',
} as Meta<typeof AvatarAvenger>;

export const List = {
  args: {
    email: 'david@weshipit.today',
    emailhover: 'dleuliette+tony@gmail.com',
    githubUrl: 'https://github.com/flexbox',
    username: '@flexbox',
  },
};
