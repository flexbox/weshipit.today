import { Button } from '@weshipit/ui/button/button';
import { Input, Label, LabelHint, Textarea } from '@weshipit/ui/field/field';
import { Hyperlink } from '@weshipit/ui/hyperlink/hyperlink';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { DeleteMagnetButton } from '../../../../../components/hq/delete-magnet-button';
import { HqShell } from '../../../../../components/hq/hq-shell';
import { MagnetMarkdown } from '../../../../../components/hq/magnet-markdown';
import { hqMetadata } from '../../../../../utils/hq/metadata';
import { requireOwner } from '../../../../../utils/hq/owner';
import { getHqAdmin } from '../../../../../utils/hq/supabase';

// Private, per request: never prerendered or cached.
export const dynamic = 'force-dynamic';

interface MagnetPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * The magnet being edited, or null for /hq/magnets/new. Any other id that
 * is not a stored magnet is a 404. Checks the owner first, so the title
 * never reaches the head of a signed-out request. `cache()` shares one
 * database read between `generateMetadata` and the page.
 */
const loadMagnet = cache(async (id: string) => {
  await requireOwner();
  if (id === 'new') return null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data: magnet } = await getHqAdmin()
    .from('lead_magnets')
    .select('id, slug, title, pitch, bullets, content_md, published')
    .eq('id', id)
    .maybeSingle();
  if (!magnet) notFound();
  return magnet;
});

export async function generateMetadata({
  params,
}: MagnetPageProps): Promise<Metadata> {
  const magnet = await loadMagnet((await params).id);
  return hqMetadata(magnet ? magnet.title : 'Nouveau magnet');
}

async function countLeads(magnetId: string) {
  const { count } = await getHqAdmin()
    .from('leads')
    .select('id', { count: 'exact', head: true })
    .eq('lead_magnet_id', magnetId);
  return count ?? 0;
}

export default async function MagnetPage({
  params,
  searchParams,
}: MagnetPageProps) {
  const magnet = await loadMagnet((await params).id);
  const query = await searchParams;
  const leadCount = magnet ? await countLeads(magnet.id) : 0;
  const error = typeof query.error === 'string' ? query.error : null;

  return (
    <HqShell
      title={magnet ? magnet.title : 'Nouveau magnet'}
      back={{ href: '/hq', label: 'Tableau de bord' }}
    >
      {query.saved === '1' && (
        <p
          role="status"
          className="mb-6 rounded bg-green-50 px-3 py-2 text-sm text-green-800"
        >
          Enregistré.
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mb-6 rounded bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      <form
        method="post"
        action="/api/hq/magnets"
        className="grid max-w-3xl gap-5"
      >
        <input type="hidden" name="id" value={magnet?.id ?? ''} />
        <div>
          <Label htmlFor="title" className="mb-1">
            Titre
          </Label>
          <Input
            id="title"
            name="title"
            required
            maxLength={160}
            defaultValue={magnet?.title}
          />
        </div>
        <div>
          <Label htmlFor="slug" className="mb-1">
            Slug <LabelHint>(l’adresse : /r/slug)</LabelHint>
          </Label>
          <Input
            id="slug"
            name="slug"
            required
            maxLength={80}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            defaultValue={magnet?.slug}
          />
        </div>
        <div>
          <Label htmlFor="pitch" className="mb-1">
            Promesse <LabelHint>(une phrase)</LabelHint>
          </Label>
          <Input
            id="pitch"
            name="pitch"
            required
            maxLength={300}
            defaultValue={magnet?.pitch}
          />
        </div>
        <div>
          <Label htmlFor="bullets" className="mb-1">
            Ce que la personne reçoit{' '}
            <LabelHint>(une ligne par point, 8 max)</LabelHint>
          </Label>
          <Textarea
            id="bullets"
            name="bullets"
            rows={4}
            defaultValue={magnet?.bullets.join('\n')}
          />
        </div>
        <div>
          <Label htmlFor="content_md" className="mb-1">
            Contenu en markdown{' '}
            <LabelHint>
              (
              <Hyperlink
                href="https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"
                isExternal
                className="underline underline-offset-2 hover:text-slate-900 dark:hover:text-white"
              >
                guide
              </Hyperlink>
              )
            </LabelHint>
          </Label>
          <Textarea
            id="content_md"
            name="content_md"
            required
            rows={18}
            defaultValue={magnet?.content_md}
            className="font-mono text-sm"
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            name="published"
            defaultChecked={magnet?.published}
            className="size-4"
          />
          En ligne
        </label>
        <div className="flex items-center gap-4">
          <Button as="button" variant="primary" size="lg">
            Enregistrer
          </Button>
          {magnet && (
            <Link
              href={`/r/${magnet.slug}`}
              className="text-sm text-blue-600 hover:underline"
            >
              Voir la page /r/{magnet.slug}
            </Link>
          )}
        </div>
      </form>

      {magnet && (
        <section className="mt-16 max-w-3xl">
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
            Aperçu du contenu enregistré
          </h2>
          <div className="rounded-lg p-6 ring-1 ring-slate-200 dark:ring-white/10">
            <MagnetMarkdown content={magnet.content_md} />
          </div>
        </section>
      )}

      {magnet && (
        <section className="mt-16 max-w-3xl">
          <h2 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
            Supprimer
          </h2>
          {leadCount > 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Ce magnet a {leadCount} lead{leadCount > 1 ? 's' : ''}, il ne peut
              pas être supprimé. Décoche « En ligne » pour le retirer, ou{' '}
              <Link
                href={`/hq/leads?magnet=${magnet.id}`}
                className="text-blue-600 hover:underline"
              >
                supprime ses leads
              </Link>{' '}
              d’abord.
            </p>
          ) : (
            <>
              <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
                Aucun lead, la suppression est définitive. La page /r/
                {magnet.slug} renverra une 404.
              </p>
              <DeleteMagnetButton id={magnet.id} title={magnet.title} />
            </>
          )}
        </section>
      )}
    </HqShell>
  );
}
