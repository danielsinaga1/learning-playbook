import english from './en.txt?raw';
import { financePageCount } from '../finance';

const indonesian = import.meta.glob<string>('./id-*.txt', { eager: true, query: '?raw', import: 'default' });

export type BookLanguage = 'id' | 'en';

// Page numbers are the PDF's own, including all three preliminary pages.
function pages(files: string[]) {
  const result: string[] = [];
  for (const file of files) {
    const parts = file.replace(/\r/g, '').split(/^@@ (\d+)\n/m);
    for (let i = 1; i < parts.length; i += 2) {
      result[Number(parts[i])] = parts[i + 1].trim();
    }
  }
  return result;
}

export const book = { id: pages(Object.values(indonesian)), en: pages([english]) };
export const pageNumbers = Array.from({ length: financePageCount }, (_, i) => i + 1);

export function searchBook(query: string, preferred: BookLanguage) {
  const needle = query.toLowerCase().trim().replace(/\s+/g, ' ');
  if (!needle) return [];
  const languages: BookLanguage[] = [preferred, preferred === 'id' ? 'en' : 'id'];
  const results = [];
  for (const page of pageNumbers) {
    for (const language of languages) {
      const text = book[language][page].replace(/^(?:#{1,2}|!|=) /gm, '').replace(/[\s|]+/g, ' ');
      const match = text.toLowerCase().indexOf(needle);
      if (match < 0) continue;
      const end = match + needle.length;
      const before = (match > 40 ? '…' : '') + text.slice(Math.max(0, match - 40), match);
      const after = text.slice(end, end + 64) + (text.length > end + 64 ? '…' : '');
      results.push({ page, language, before, term: text.slice(match, end), after });
      break;
    }
  }
  return results;
}
