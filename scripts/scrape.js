// scripts/scrape.js
const { allTopicTerms, caribbeanFilters } = require('./filters.js');
const fs = require('fs');
const path = require('path');

//const LIMIT = 15;  // ← change this number

async function fetchWithTimeout(url, ms = 30000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

function parseCSVLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') { fields.push(current); current = ''; }
      else current += ch;
    }
  }
  fields.push(current);
  return fields;
}

function deriveRegion(subjects, bookshelves) {
  const text = `${subjects} ${bookshelves}`.toLowerCase();
  return caribbeanFilters.countries.find(c => text.includes(c)) || 'caribbean';
}

function deriveType(subjects, bookshelves) {
  const text = `${subjects} ${bookshelves}`.toLowerCase();
  if (/poetry|poem/.test(text)) return 'poetry';
  if (/fiction|novel/.test(text)) return 'fiction';
  return 'nonfiction';
}

(async () => {
  // 1. Download the full catalog
  console.log('Downloading Gutenberg catalog (~5 MB)...');
  const res = await fetchWithTimeout('https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv');
  if (!res.ok) {
    console.error(`Failed: HTTP ${res.status}`);
    process.exit(1);
  }
  const csvText = await res.text();
  console.log('Downloaded. Parsing...\n');

  // 2. Parse CSV
  const lines = csvText.split('\n').filter(l => l.trim());
  const header = parseCSVLine(lines[0]);
  const colIdx = {};
  header.forEach((h, i) => colIdx[h.trim()] = i);

  const books = [];
  for (let i = 1; i < lines.length; i++) {
    const fields = parseCSVLine(lines[i]);
    books.push({
      id: fields[colIdx['Text#']] || '',
      title: fields[colIdx['Title']] || '',
      language: fields[colIdx['Language']] || '',
      authors: fields[colIdx['Authors']] || '',
      subjects: fields[colIdx['Subjects']] || '',
      bookshelves: fields[colIdx['Bookshelves']] || '',
    });
  }
  console.log(`Total books in catalog: ${books.length}\n`);

  // 3. Filter for Caribbean-relevant books
  const seen = new Set();
  const caribbeanBooks = [];

  for (const book of books) {
    const searchText = `${book.title} ${book.authors} ${book.subjects} ${book.bookshelves}`.toLowerCase();
    const matchesTopic = allTopicTerms.some(term => searchText.includes(term));
    const matchesAuthor = caribbeanFilters.authors.some(a => searchText.includes(a));

    if ((matchesTopic || matchesAuthor) && !seen.has(book.id)) {
      seen.add(book.id);
      caribbeanBooks.push(book);
    }
  }

  // 4. Language filter
  const filtered = caribbeanBooks.filter(book =>
    caribbeanFilters.languages.some(lang => book.language.toLowerCase().includes(lang))
  );

  // 5. Take only the first N
  //const finalBooks = filtered.slice(0, LIMIT);
  const finalBooks = filtered;

  console.log(`Found ${filtered.length} Caribbean-relevant books. Taking first ${finalBooks.length}.\n`);

  // 6. Create local epubs/ folder
  const epubsDir = path.join(__dirname, '..', 'epubs');
  if (!fs.existsSync(epubsDir)) fs.mkdirSync(epubsDir, { recursive: true });

  // 7. Download each EPUB
  const rows = [];

  for (let i = 0; i < finalBooks.length; i++) {
    const book = finalBooks[i];
    const epubUrl = `https://www.gutenberg.org/ebooks/${book.id}.epub3.images`;
    const localPath = path.join(epubsDir, `${book.id}.epub`);

    console.log(`  ${String(i + 1).padStart(2)}/${finalBooks.length} [${book.id}] ${book.title}`);

    try {
      const epubRes = await fetchWithTimeout(epubUrl, 30000);
      if (!epubRes.ok) {
        console.log(`       SKIP — no EPUB (HTTP ${epubRes.status})`);
        continue;
      }
      const buffer = Buffer.from(await epubRes.arrayBuffer());
      fs.writeFileSync(localPath, buffer);
      console.log(`       OK — ${(buffer.length / 1024).toFixed(0)} KB saved to epubs/${book.id}.epub`);

      const region = deriveRegion(book.subjects, book.bookshelves);
      const bookType = deriveType(book.subjects, book.bookshelves);
      const r2Key = `epubs/${book.id}.epub`;

      rows.push({
        gutenberg_id: book.id,
        title: book.title,
        author: book.authors,
        region,
        language: book.language,
        book_type: bookType,
        r2_key: r2Key,
      });
    } catch (e) {
      console.log(`       ERROR: ${e.message}`);
    }

    // Be polite to Gutenberg
    await new Promise(r => setTimeout(r, 1000));
  }

  // 8. Generate seed.sql
  const sqlRows = rows.map(b =>
    `  ('${b.gutenberg_id}', '${b.title.replace(/'/g, "''")}', '${b.author.replace(/'/g, "''")}', '${b.region}', '${b.language}', '${b.book_type}', true, '${b.r2_key}')`
  );

  const sql = `insert into public.books (gutenberg_id, title, author, region, language, book_type, is_drm_free, r2_key) values\n${sqlRows.join(',\n')};\n`;

  const sqlPath = path.join(__dirname, '..', 'seed.sql');
  fs.writeFileSync(sqlPath, sql);
  console.log(`\nDone. ${rows.length} EPUBs in ./epubs/ and seed.sql written.`);
  console.log('Next steps:');
  console.log('  1. Paste seed.sql into Supabase SQL Editor → Run');
  console.log('  2. Re-upload the folder (including epubs/) to Cloudflare Pages');
})();
