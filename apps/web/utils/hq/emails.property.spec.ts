import fc from 'fast-check';
import {
  editedFollowupEmail,
  escapeHtml,
  followupEmail,
  signInEmail,
} from './emails';

/** Characters that HTML would read as markup, mixed into URL-ish strings. */
const nasty = fc.constantFrom(
  '<',
  '>',
  '"',
  "'",
  '&',
  '<script>',
  '"><img src=x>',
);
const url = fc.oneof(
  fc.webUrl({ withFragments: true, withQueryParameters: true }),
  fc
    .tuple(
      fc.webUrl(),
      fc.array(nasty, { maxLength: 3 }),
      fc.string({ maxLength: 10 }),
    )
    .map(([u, bits, tail]) => `${u}?token_hash=${bits.join('')}${tail}`),
  fc.string(),
);

describe('signInEmail (6b0dd943)', () => {
  it('6b0dd943: the text carries the raw link and the html its escaped form, with no markup from the URL', () => {
    fc.assert(
      fc.property(url, (link) => {
        const { html, subject, text } = signInEmail(link);
        expect(text).toContain(link);
        expect(html).toContain(`href="${escapeHtml(link)}"`);
        // The html is the fixed template with the escaped link in its one
        // slot, so no `<` or `"` from the URL can open a tag or close the
        // attribute.
        const SLOT = 'URL_SLOT_9f2c';
        expect(html).toBe(
          signInEmail(SLOT).html.replace(SLOT, () => escapeHtml(link)),
        );
        expect(signInEmail(SLOT).html.split(SLOT)).toHaveLength(2);
        expect(subject).toBe('Ton lien de connexion HQ');
      }),
      {
        examples: [
          [
            'https://weshipit.today/api/hq/auth/callback?token_hash=abc&type=magiclink',
          ],
          ['https://x.co/?a="><script>alert(1)</script>'],
        ],
      },
    );
  });
});

describe('escapeHtml', () => {
  // Proof: '&' is replaced first, so every '&' in the output belongs to an
  // entity the function wrote; the other four characters are then replaced
  // by entities that contain none of < > " '. Decoding the five entities
  // (amp last) inverts the replacements in reverse order.
  it('leaves no < > " \' and round-trips through decoding', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (s) => {
        const out = escapeHtml(s);
        expect(out).not.toMatch(/[<>"']/);
        const decoded = out
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&amp;/g, '&');
        expect(decoded).toBe(s);
      }),
    );
  });
});

describe('editedFollowupEmail', () => {
  // Proof: every paragraph goes through escapeHtml before '<br>' is added,
  // so the only tags in the body are the template's <p> and the <br>s.
  it('never lets a tag from the edited text into the html', () => {
    fc.assert(
      fc.property(fc.string(), fc.string(), (subject, text) => {
        const { html } = editedFollowupEmail({ subject, text });
        const tags = html.match(/<\/?([a-z]+)/g) ?? [];
        for (const tag of tags) {
          expect([
            '<!doctype',
            '<html',
            '<body',
            '<div',
            '<p',
            '<br',
            '</p',
            '</div',
            '</body',
            '</html',
          ]).toContain(tag);
        }
      }),
    );
  });
});

describe('followupEmail (8cd63217)', () => {
  it('8cd63217: the follow-up is one question and nothing after it: no signature, in any language, for any magnet or source', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('fr' as const, 'en' as const, undefined),
        fc.option(
          fc.string({ minLength: 1 }).filter((title) => !/[\n\r]/.test(title)),
          { nil: undefined },
        ),
        fc.option(
          fc.oneof(fc.constantFrom('audit:security', 'r-page'), fc.string()),
          { nil: undefined },
        ),
        (locale, magnetTitle, source) => {
          const { html, text } = followupEmail({ locale, magnetTitle, source });
          // One line, ending on the question mark.
          expect(text).not.toMatch(/[\n\r]/);
          expect(text.trimEnd().endsWith('?')).toBe(true);
          // One paragraph: a signature would be a second one.
          expect(html.match(/<p[ >]/g)).toHaveLength(1);
        },
      ),
      { examples: [['fr', 'Checklist de sécurité', 'r-page']] },
    );
  });
});
