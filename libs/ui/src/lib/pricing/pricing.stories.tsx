import { Pricing } from './pricing';

export default {
  title: 'Pricing',
  component: Pricing,
};

export const Default = () => <Pricing />;

export const French = () => <Pricing lang="fr" />;
