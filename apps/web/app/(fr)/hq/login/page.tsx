import {
  type LoginError,
  LoginCard,
} from '../../../../components/hq/login-card';
import { PageShell } from '../../../../components/page-shell';
import { hqMetadata } from '../../../../utils/hq/metadata';

// Reads ?sent and ?error on each request.
export const dynamic = 'force-dynamic';

export const metadata = hqMetadata('Connexion');

/** Magic-link sign-in for the one HQ user. */
export default async function HqLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const sent = query.sent === '1';
  // ?error=1 comes from the auth callback, ?error=send from /api/hq/login.
  const error: LoginError | null =
    query.error === 'send' ? 'send' : query.error === '1' ? 'link' : null;

  return (
    <PageShell withContainer>
      <div className="mx-auto max-w-sm py-24">
        <LoginCard sent={sent} error={error} />
      </div>
    </PageShell>
  );
}
