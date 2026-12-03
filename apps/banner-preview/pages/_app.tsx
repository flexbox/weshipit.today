import { AppProps } from 'next/app';
import { Inter, Space_Grotesk } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';

import { PostHogErrorBoundary } from '../components/PostHogErrorBoundary';
import { PostHogInit } from '../components/PostHogInit';

import './styles.css';

const inter = Inter({
  display: 'swap',
  style: ['normal'],
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

const spaceGrotesk = Space_Grotesk({
  display: 'swap',
  style: ['normal'],
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['700'],
});

function CustomApp({ Component, pageProps }: AppProps) {
  return (
    <PostHogErrorBoundary>
      <div
        className={`${inter.className} ${spaceGrotesk.variable} antialiased`}
      >
        <PostHogInit />
        <Component {...pageProps} />
        <Analytics />
      </div>
    </PostHogErrorBoundary>
  );
}

export default CustomApp;
