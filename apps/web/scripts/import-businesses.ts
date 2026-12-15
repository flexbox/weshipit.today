/**
 * Imports businesses into HQ from a JSON file kept outside git.
 *
 *   cd apps/web
 *   bun scripts/import-businesses.ts ~/path/businesses.json          # checks only
 *   bun scripts/import-businesses.ts ~/path/businesses.json --write  # imports
 *
 * It reads HQ_SUPABASE_URL and HQ_SUPABASE_SECRET_KEY (bun loads .env.local
 * of the current folder). Without --write nothing is written. It never asks
 * Hunter for an email. Format of the file: docs/hq/businesses-import.md.
 */
import { readFile } from 'node:fs/promises';
import {
  importSeed,
  knownDomains,
  parseSeed,
} from '../utils/hq/businesses/seed';
import { env, getHqAdmin } from '../utils/hq/supabase';

async function main() {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  const [file] = args.filter((arg) => !arg.startsWith('--'));
  if (!file) {
    console.error(
      'Usage: bun scripts/import-businesses.ts <file.json> [--write]',
    );
    return 1;
  }

  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    console.error(`Fichier illisible : ${(error as Error).message}`);
    return 1;
  }
  const parsed = parseSeed(raw);
  if (!parsed.ok) {
    console.error(`${parsed.errors.length} erreur(s), rien n'a été écrit :`);
    for (const error of parsed.errors) console.error(`- ${error}`);
    return 1;
  }

  const host = new URL(env('HQ_SUPABASE_URL')).host;
  const db = getHqAdmin();
  const known = await knownDomains(db, parsed.entries);
  console.log(`Base : ${host}`);
  console.log(`${parsed.entries.length} boîte(s) dans le fichier :`);
  for (const entry of parsed.entries) {
    const details = [
      known.has(entry.business.domain) ? 'déjà dans HQ' : 'nouvelle',
      entry.postings.length > 0 ? `${entry.postings.length} offre(s)` : null,
      entry.disqualifiedReason ? `écartée : ${entry.disqualifiedReason}` : null,
    ].filter(Boolean);
    console.log(`- ${entry.business.domain} (${details.join(', ')})`);
  }

  if (!write) {
    console.log('\nVérification seule. Relancer avec --write pour importer.');
    return 0;
  }
  const report = await importSeed(db, parsed.entries);
  console.log(
    `\nImport terminé : ${report.created.length} créée(s), ${report.existing.length} déjà présente(s), ${report.postings} offre(s) ajoutée(s), ${report.disqualified.length} écartée(s).`,
  );
  return 0;
}

main().then(
  (code) => process.exit(code),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
