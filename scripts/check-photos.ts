import { existsSync, readdirSync } from 'node:fs';
import { createSeed } from '../src/store/seed';

const products = createSeed().products;
const missing = products.filter((p) => !existsSync(`public/${p.image}`));
console.log(`Rasmlar: ${products.length - missing.length}/${products.length} tayyor`);
for (const p of missing) console.log(`  yo'q: public/${p.image}  (${p.name})`);

const used = new Set(products.map((p) => p.image.replace('photos/', '')));
const dupes = products.filter((p, i) => products.findIndex((q) => q.image === p.image) !== i);
const orphans = readdirSync('public/photos').filter((f) => f.endsWith('.jpg') && !used.has(f));
for (const f of orphans) console.log(`  ishlatilmaydi: public/photos/${f}`);
for (const p of dupes) console.log(`  takror rasm: ${p.image}`);
if (missing.length || orphans.length || dupes.length) process.exitCode = 1;
