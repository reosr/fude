const routes = [
  '/', '/belajar', '/kosakata', '/flashcard', '/konjugasi', '/baca', '/terjemahan',
  '/irodori', '/irodori/starter/lesson-1', '/irodori/elementary-1/lesson-1', '/irodori/pre-intermediate/lesson-1',
  '/profil', '/jlpt', '/gacha', '/bentuk-kata', '/ungkapan-praktis', '/admin',
];
for (const route of routes) {
  try {
    const started = Date.now();
    const res = await fetch('http://localhost:3000' + route, { redirect: 'follow' });
    const text = await res.text();
    const ms = Date.now() - started;
    const hasError = text.includes('Application error') || text.includes('Internal Server Error');
    console.log(`${res.status} ${route} ${ms}ms len=${text.length}${hasError ? ' ERROR-MARKER' : ''}`);
  } catch (e) {
    console.log(`FAIL ${route} ${String(e).slice(0, 120)}`);
  }
}
// API checks
try {
  const r = await fetch('http://localhost:3000/api/vocabulary?track=irodori&bab=1&n3Bab=1&course=starter&completed=&includeLocked=0');
  const j = await r.json();
  console.log('API vocabulary irodori:', r.status, 'items:', j.items?.length, 'counts:', JSON.stringify(j.counts));
} catch (e) { console.log('API FAIL', String(e).slice(0, 120)); }
try {
  const r = await fetch('http://localhost:3000/audio/irodori-vocab/945939f5a6701247744e0e19e91e8a76.mp3');
  console.log('sample mp3:', r.status, r.headers.get('content-type'));
} catch (e) { console.log('MP3 FAIL', String(e).slice(0, 120)); }
