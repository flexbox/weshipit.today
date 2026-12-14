import React from 'react';
import { CAL_ONBOARDING_URL } from '~/utils/links';
import dynamic from 'next/dynamic';

import { H1, Rarr, Subheading, LargeSubheading } from '~/components/Typography';
import { PrimaryButton } from '~/components/Button';
import Avatar from '~/components/Avatar';

import { AnimatedText, AvatarGrid, HeroGrid } from './style';

const Typewriter = dynamic(() => import('./Typewriter'), { ssr: false });

export default function Hero() {
  return (
    <>
      <AvatarGrid>
        <div className="flex items-center">
          <Avatar />
        </div>
        <div>
          <LargeSubheading>Hi, I’m David</LargeSubheading>
          <AnimatedText>
            <H1 style={{ textTransform: 'none' }}>
              <Typewriter />
            </H1>
          </AnimatedText>
          <LargeSubheading>
            I’m a French <strong>freelance React Native developer</strong>,
            building React Native apps since 2016.
            <br />
            Today I work with Matthys Ducrocq at{' '}
            <a
              href="https://weshipit.today/expert-react-native"
              className="underline"
            >
              weshipit.today
            </a>
            , where we take over React Native apps in production.
          </LargeSubheading>

          <HeroGrid>
            <a href={CAL_ONBOARDING_URL}>
              <PrimaryButton>Schedule a call</PrimaryButton>
            </a>
            <Subheading style={{ marginTop: 0 }}>
              <a href={CAL_ONBOARDING_URL}>
                Speak to a Specialist
                <Rarr />
              </a>
            </Subheading>
          </HeroGrid>
        </div>
      </AvatarGrid>
    </>
  );
}
