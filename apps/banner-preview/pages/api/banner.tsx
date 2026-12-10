import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { NextApiRequest, NextApiResponse } from 'next';
import { ImageResponse } from 'next/og';

import { SourceBanner } from '../../components/source-banner';
import {
  INTERVIEW_LOGOS,
  isPlatform,
  PLATFORM_SIZES,
  queryParam,
} from '../../lib/banner-platforms';

const interRegular = fetch(
  new URL(
    'https://cdn.jsdelivr.net/npm/@fontsource/inter/files/inter-latin-400-normal.woff',
    import.meta.url,
  ),
).then((res) => res.arrayBuffer());

// Headlines mirror the website's `font-display` token (Space Grotesk 700).
// Satori can't decode woff2, so pull the .woff build.
const spaceGroteskBold = fetch(
  new URL(
    'https://cdn.jsdelivr.net/npm/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff',
    import.meta.url,
  ),
).then((res) => res.arrayBuffer());

const jetbrainsMonoRegular = fetch(
  new URL(
    'https://cdn.jsdelivr.net/npm/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff',
    import.meta.url,
  ),
).then((res) => res.arrayBuffer());

const LOGO_DIR = join(process.cwd(), 'public/images/podcast-logos');

const logos = Promise.all(
  INTERVIEW_LOGOS.map(async ({ ext, slug }) => {
    const data = await readFile(join(LOGO_DIR, `${slug}.${ext}`));
    const mime = ext === 'jpg' ? 'image/jpeg' : 'image/png';
    return `data:${mime};base64,${data.toString('base64')}`;
  }),
);

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  try {
    const platformParam = queryParam(req.query.platform);

    if (!isPlatform(platformParam)) {
      res
        .status(400)
        .send(
          'Missing or invalid "platform" query param. Use linkedin, youtube, x, or og.',
        );
      return;
    }

    const { height, width } = PLATFORM_SIZES[platformParam];

    const headline = queryParam(req.query.headline) ?? undefined;
    const tagline = queryParam(req.query.tagline) ?? undefined;
    const url = queryParam(req.query.url) ?? undefined;

    const [regularData, displayData, monoRegularData, logoData] =
      await Promise.all([
        interRegular,
        spaceGroteskBold,
        jetbrainsMonoRegular,
        logos,
      ]);

    const image = new ImageResponse(
      <SourceBanner
        width={width}
        height={height}
        platform={platformParam}
        headline={headline}
        tagline={tagline}
        url={url}
        logos={logoData}
      />,
      {
        emoji: 'twemoji',
        fonts: [
          {
            data: regularData,
            name: 'Inter',
            style: 'normal',
            weight: 400,
          },
          {
            data: displayData,
            name: 'Space Grotesk',
            style: 'normal',
            weight: 700,
          },
          {
            data: monoRegularData,
            name: 'JetBrains Mono',
            style: 'normal',
            weight: 400,
          },
        ],
        height,
        width,
      },
    );

    const png = Buffer.from(await image.arrayBuffer());
    res.setHeader('Content-Type', 'image/png');
    // Same header @vercel/og's ImageResponse sent before the migration.
    res.setHeader(
      'Cache-Control',
      'public, immutable, no-transform, max-age=31536000',
    );
    res.status(200).send(png);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    console.error(message);
    res.status(500).send('Failed to generate banner');
  }
}
