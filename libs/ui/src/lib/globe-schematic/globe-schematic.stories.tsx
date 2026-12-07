import { Meta } from '@storybook/react';
import { GlobeSchematic } from './globe-schematic';

export default {
  component: GlobeSchematic,
  title: 'Animations/GlobeSchematic',
} as Meta<typeof GlobeSchematic>;

export const Customers = {
  args: {
    className: 'max-w-[480px] text-primary dark:text-blue-400',
    locations: [
      { label: 'USA', labelSide: 'top-left', latitude: 42.6, longitude: -83.1 },
      { label: 'UK', labelSide: 'top-left', latitude: 51.5, longitude: -0.1 },
      {
        label: 'France',
        labelSide: 'bottom-left',
        latitude: 48.9,
        longitude: 2.4,
      },
      { label: 'Germany', latitude: 52.5, longitude: 13.4 },
    ],
    title: 'Globe with a marker on each country where our customers are based',
  },
};
