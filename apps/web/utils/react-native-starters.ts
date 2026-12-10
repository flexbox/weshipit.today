import round from 'lodash/round';
import type {
  CategorizedStarters,
  StarterRecord,
} from '../fixtures/starters.fixture';

/**
 * Pure logic of the starters directory (pages/react-native-starters). Only
 * levels with at least one starter get a section and a navigation entry.
 */
export function starterLevels(categorizedRecords: CategorizedStarters[]) {
  const levels = categorizedRecords.filter(
    (category) => category.records.length > 0,
  );
  const totalStarters = levels.reduce(
    (total, category) => total + category.records.length,
    0,
  );
  // rounded down for the SEO title, so it stays true as the list grows
  const seoCount = round(totalStarters, -1);
  return { levels, seoCount, totalStarters };
}

/**
 * Starters grouped by level, Beginner first. Sorts `records` in place, like
 * getStaticProps always did.
 */
export function categorizeStarters(
  records: StarterRecord[],
): CategorizedStarters[] {
  records.sort((a, b) => {
    const levelA = a.fields.level.toLowerCase();
    const levelB = b.fields.level.toLowerCase();

    if (levelA === 'beginner' && levelB !== 'beginner') {
      return -1;
    }
    if (levelA !== 'beginner' && levelB === 'beginner') {
      return 1;
    }
    if (levelA === 'intermediate' && levelB !== 'intermediate') {
      return -1;
    }
    if (levelA !== 'intermediate' && levelB === 'intermediate') {
      return 1;
    }

    return 0;
  });

  const categorizedRecords: CategorizedStarters[] = [
    { records: [], title: 'Beginner' },
    { records: [], title: 'Intermediate' },
    { records: [], title: 'Advanced' },
  ];

  records.forEach((record) => {
    const level = record.fields.level.toLowerCase();
    if (level === 'beginner') {
      categorizedRecords[0].records.push(record);
    } else if (level === 'intermediate') {
      categorizedRecords[1].records.push(record);
    } else if (level === 'advanced') {
      categorizedRecords[2].records.push(record);
    }
  });

  return categorizedRecords;
}
