// Makes an invented example woman's three looks for her pinned figure on the evening page:
// one full-length cut-out (the dress), then the coat and the robe edited from that cut-out so all three stay in register
// (same pose, same frame: the page only fades the top one). LU Cloud, model nano-banana-3-edit, op "studio",
// transparent background. Every look is fully dressed. Only for the invented sandbox women, never a real woman's photos.
//
//   LU_API_KEY=lu_... NODE_USE_ENV_PROXY=1 node scripts/make-looks.mjs <name> <ref1> [ref2] [--res 1k|2k|4k] [--out dir]
//
// The key is read from the environment only (never commit it). Prints each quote, caps each job at its quote
// (max_credits), and writes <out>/<name>-{dress,coat,robe}.png. Convert to webp for public/club-art/six-angels/looks/.
// LU notes: an uploaded file can be used as input only once, so each step uploads its own copy; finished results
// redirect to a supabase storage host.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const API = 'https://lu-labs.ai/api/inference/v1';
const KEY = process.env.LU_API_KEY;
if (!KEY) { console.error('LU_API_KEY is not set'); process.exit(1); }
const H = { Authorization: `Bearer ${KEY}` };

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const res = opt('--res', '1k');
const out = opt('--out', 'looks-out');
const [name, ...refs] = args;
if (!name || !refs.length) { console.error('usage: make-looks.mjs <name> <ref1> [ref2] [--res 1k] [--out dir]'); process.exit(1); }

const KEEP = 'Keep everything else exactly as it is: same woman, same face and smile, same hair, same pose, same size and position in the frame, same light. Transparent background, no floor, no shadow.';
const PROMPTS = {
  dress: 'Full-length photograph of the same invented adult woman as in the reference pictures: same face, same hair, same figure. She stands upright facing the camera, weight even, arms relaxed at her sides, feet slightly apart and fully visible, centred, with a little space above her head and below her feet. She wears the same evening dress as in the references, falling to mid-calf, and simple black heels. Even, soft studio light from the front. She is cut out on a transparent background: nothing else in the picture, no floor, no shadow, no props. Photographic, natural skin, tasteful, fully clothed. No text, no watermark.',
  coat: `Edit this picture. Put a long camel-coloured wool coat on her, worn over the dress: closed and belted at the waist, collar up, long sleeves to the wrists, the hem below the knee so only a little of the dress shows beneath it. ${KEEP.replace('same light.', 'same feet and heels, same light.')} Photographic, tasteful. No text, no watermark.`,
  robe: `Edit this picture. Change only her clothes: in place of the dress she wears a short ivory silk robe, closed and tied at the waist with its own belt, a modest V neckline, sleeves to the elbow, the hem just above the knee; barefoot instead of heels. The robe stays inside the outline of the dress. ${KEEP} Photographic, tasteful, fully covered. No text, no watermark.`,
};

const call = async (url, init) => {
  const r = await fetch(API + url, { ...init, headers: { ...H, ...init?.headers } });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${url} ${r.status} ${JSON.stringify(body).slice(0, 300)}`);
  return body;
};

async function upload(file) {
  const f = new FormData();
  f.append('role', 'source');
  f.append('file', new Blob([await readFile(file)], { type: file.endsWith('.png') ? 'image/png' : file.endsWith('.webp') ? 'image/webp' : 'image/jpeg' }), path.basename(file));
  const r = await call('/files', { method: 'POST', body: f });
  return r.path ?? r.file?.path;
}

async function run(prompt, inputs, file) {
  const job = {
    kind: 'image', model: 'nano-banana-3-edit', prompt,
    params: { op: 'studio', image_paths: await Promise.all(inputs.map(upload)), studio_options: { aspect_ratio: '9:16', background: 'transparent', output_format: 'png', resolution: res } },
  };
  const json = { 'Content-Type': 'application/json' };
  const q = await call('/jobs/quote', { method: 'POST', headers: json, body: JSON.stringify(job) });
  const credits = q.credits ?? q.quote?.credits;
  console.log(path.basename(file), 'quote', credits, 'credits');
  job.params.max_credits = credits;
  job.params.client_request_id = crypto.randomUUID();
  const started = await call('/jobs', { method: 'POST', headers: json, body: JSON.stringify(job) });
  const id = started.id ?? started.job?.id;
  for (;;) {
    await new Promise(r => setTimeout(r, 5000));
    const st = await call(`/jobs/${id}`);
    const status = st.status ?? st.job?.status;
    if (['failed', 'canceled', 'cancelled', 'error'].includes(status)) throw new Error(`job ${id} ${status}`);
    if (['succeeded', 'completed', 'complete', 'done'].includes(status)) break;
  }
  const r = await fetch(`${API}/jobs/${id}/content`, { headers: H });
  await writeFile(file, Buffer.from(await r.arrayBuffer()));
  console.log('saved', file);
  return file;
}

await mkdir(out, { recursive: true });
const n = name.toLowerCase();
const dress = await run(PROMPTS.dress, refs, path.join(out, `${n}-dress.png`));
await run(PROMPTS.coat, [dress], path.join(out, `${n}-coat.png`));
await run(PROMPTS.robe, [dress], path.join(out, `${n}-robe.png`));
