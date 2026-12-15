import React, { ReactElement } from 'react';
import Layout from '~/components/Workshop/Layout';
import { WorkshopFeedbackCard } from '~/components/Form/NpsForm';

export default function feedback(): ReactElement {
  return (
    <Layout>
      <WorkshopFeedbackCard />
    </Layout>
  );
}
