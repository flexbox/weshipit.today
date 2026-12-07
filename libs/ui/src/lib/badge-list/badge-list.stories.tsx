import type { Meta } from '@storybook/react';
import { BadgeList } from './badge-list';

const Story: Meta<typeof BadgeList> = {
  component: BadgeList,
  title: 'BadgeList',
};
export default Story;

export const Primary = {
  args: {
    tags: ['iOS', 'Android', 'Web', 'MacOS', 'Windows', 'Linux', 'Unity'],
  },
};
