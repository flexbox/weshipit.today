import * as React from 'react';

import Page, { ContentContainer } from '~/components/Page';
import { WorkshopFeedbackCard } from '~/components/Form/NpsForm';
import GlobalSeo from '~/components/SEO/GlobalSeo';

const SEO_DATA = {
  seo_title: 'Feedback Workshop - David Leuliette',
  seo_description:
    'In order to improve the quality of the materials can you take 3:14 min (on average) to complete this form ?',
  image: {
    alt: 'Contact Freelance React Native Developer',
  },
};

const FeedbackWorkshopPage = () => {
  return (
    <Page withHeader>
      <GlobalSeo
        data={SEO_DATA}
        slug="feedback-workshop"
        title="I hope you enjoyed the workshop"
      />

      <ContentContainer style={{ marginTop: 30 }}>
        <WorkshopFeedbackCard />
      </ContentContainer>
    </Page>
  );
};

export default FeedbackWorkshopPage;
