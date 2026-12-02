import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Records the marketing hero from the real product: the example handoff's
 * Review page, opening its critical gap, typing an answer and saving it, so
 * the handoff goes from "Not ready" to "Ready to share". Nothing is mocked —
 * this drives the running app in headless Chromium over the DevTools
 * protocol and encodes the frames with ffmpeg.
 *
 * Run against a local dev server, with an account that has a fresh example
 * handoff (Dashboard → "Open the example", or delete and reopen it):
 *
 *   CAPTURE_EMAIL=… CAPTURE_PASSWORD=… CAPTURE_HANDOFF_ID=… npm run capture:hero
 *
 * Optional: CAPTURE_BASE_URL (default http://localhost:3000), CHROME_PATH,
 * FFMPEG_PATH (default: the Chromium and ffmpeg Playwright keeps in
 * %LOCALAPPDATA%\ms-playwright). Writes public/marketing/hero-review.webm,
 * hero-review-poster.png (first frame) and hero-review-final.png (last frame).
 *
 * Re-record whenever the Review page's UI changes, so the hero never shows
 * a screen the product no longer has.
 */

const BASE = process.env.CAPTURE_BASE_URL ?? 'http://localhost:3000';
const EMAIL = requireEnv('CAPTURE_EMAIL');
const PASSWORD = requireEnv('CAPTURE_PASSWORD');
const HANDOFF_ID = requireEnv('CAPTURE_HANDOFF_ID');
const PLAYWRIGHT = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright');
const CHROME = process.env.CHROME_PATH ?? join(PLAYWRIGHT, 'chromium-1243', 'chrome-win64', 'chrome.exe');
const FFMPEG = process.env.FFMPEG_PATH ?? join(PLAYWRIGHT, 'ffmpeg-1011', 'ffmpeg-win64.exe');
const OUT_DIR = join(process.cwd(), 'public', 'marketing');

// The app's sidebar holds the signed-in account's name and usage; the hero
// shows the main area only.
// Sidebar.tsx's w-60, plus its 1px border.
const SIDEBAR_CSS_PX = 241;
const VIEWPORT = { width: 1440, height: 900, scale: 2 };
const FPS = 30;
const OUTPUT_WIDTH = 1600;
const ANSWER = 'Show “Your card was declined. Try another card.” above Pay. Keep the form filled in and focus the card number.';

type Frame = { at: number; jpeg: Buffer };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function main(): Promise<void> {
  const cookies = await signIn();

  const port = 9335;
  const chrome = spawn(
    CHROME,
    ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'bb-hero-'))}`, '--hide-scrollbars', 'about:blank'],
    { stdio: 'ignore' },
  );

  try {
    const cdp = await connect(port);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    for (const [name, value] of cookies) {
      await cdp.send('Network.setCookie', { name, value, domain: new URL(BASE).hostname, path: '/', httpOnly: true });
    }
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: VIEWPORT.width, height: VIEWPORT.height, deviceScaleFactor: VIEWPORT.scale, mobile: false });
    // The app's own transitions are short; reduced motion keeps every state
    // change crisp in the recording.
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

    await cdp.send('Page.navigate', { url: `${BASE}/handoffs/${HANDOFF_ID}` });
    await sleep(7000);
    await cdp.eval(`document.querySelector('[aria-label="Next screen"]').click()`);
    await sleep(2500);
    await cdp.eval('window.scrollTo(0, 0)');

    const frames: Frame[] = [];
    const started = Date.now();
    cdp.on('Page.screencastFrame', (params: { data: string; sessionId: number }) => {
      frames.push({ at: Date.now() - started, jpeg: Buffer.from(params.data, 'base64') });
      void cdp.send('Page.screencastFrameAck', { sessionId: params.sessionId });
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: VIEWPORT.width * VIEWPORT.scale, maxHeight: VIEWPORT.height * VIEWPORT.scale, everyNthFrame: 1 });

    await sleep(1200);
    const opened = await cdp.eval(
      `(() => { const b = [...document.querySelectorAll('button[data-review-nav="gap"]')].find((x) => /No declined-card/.test(x.textContent ?? '')); if (!b) return false; b.click(); return true; })()`,
    );
    if (!opened) throw new Error('Critical gap not found. Is the example handoff fresh?');
    await sleep(1000);
    await cdp.eval(`document.querySelector('textarea[id^="answer-"]').focus()`);
    for (const char of ANSWER) {
      await cdp.send('Input.insertText', { text: char });
      await sleep(24);
    }
    await sleep(600);
    await cdp.eval(`[...document.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Save answer')?.click()`);
    // Wait for the real state change rather than a fixed delay: saving goes
    // through a server action and its time varies.
    let isReady = false;
    for (let i = 0; i < 60 && !isReady; i++) {
      await sleep(250);
      isReady = Boolean(await cdp.eval(`document.body.innerText.includes('Ready to share')`));
    }
    if (!isReady) throw new Error('The handoff never reached "Ready to share".');
    await sleep(1800);
    await cdp.send('Page.stopScreencast');
    await cdp.eval('window.scrollTo(0, 0)');
    const duration = Date.now() - started;
    cdp.close();

    if (frames.length < 2) throw new Error('No frames captured.');
    await encode(frames, duration);
  } finally {
    chrome.kill();
  }
}

async function signIn(): Promise<Map<string, string>> {
  const jar = new Map<string, string>();
  const keep = (res: Response) => {
    for (const cookie of res.headers.getSetCookie()) {
      const [pair = ''] = cookie.split(';');
      const i = pair.indexOf('=');
      jar.set(pair.slice(0, i), pair.slice(i + 1));
    }
  };
  const header = () => [...jar].map(([k, v]) => `${k}=${v}`).join('; ');

  const csrf = await fetch(`${BASE}/api/auth/csrf`);
  keep(csrf);
  const { csrfToken } = (await csrf.json()) as { csrfToken: string };
  const res = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie: header() },
    body: new URLSearchParams({ csrfToken, email: EMAIL, password: PASSWORD, callbackUrl: `${BASE}/handoffs` }),
  });
  keep(res);
  if (![...jar.keys()].some((k) => k.includes('session-token'))) throw new Error(`Sign-in failed (${res.status}).`);
  return jar;
}

type Cdp = {
  send: (method: string, params?: Record<string, unknown>) => Promise<{ result?: { result?: { value?: unknown } } }>;
  eval: (expression: string) => Promise<unknown>;
  on: (method: string, handler: (params: never) => void) => void;
  close: () => void;
};

async function connect(port: number): Promise<Cdp> {
  let targets: { type: string; webSocketDebuggerUrl: string }[] = [];
  for (let i = 0; i < 40 && targets.length === 0; i++) {
    try {
      targets = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()) as typeof targets;
    } catch {
      await sleep(250);
    }
  }
  const page = targets.find((t) => t.type === 'page');
  if (!page) throw new Error('Chromium did not start.');

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener('open', resolve, { once: true }));
  let id = 0;
  const pending = new Map<number, (message: unknown) => void>();
  const handlers = new Map<string, (params: never) => void>();
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(String(event.data)) as { id?: number; method?: string; params?: never };
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)?.(message);
      pending.delete(message.id);
    } else if (message.method && handlers.has(message.method)) {
      handlers.get(message.method)?.(message.params as never);
    }
  });
  const send: Cdp['send'] = (method, params = {}) =>
    new Promise((resolve) => {
      const i = ++id;
      pending.set(i, resolve as (message: unknown) => void);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  return {
    send,
    eval: async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value,
    on: (method, handler) => handlers.set(method, handler),
    close: () => ws.close(),
  };
}

/** Fixed-rate re-timing of the screencast (which only sends frames on change), then crop + scale + VP8. */
async function encode(frames: Frame[], duration: number): Promise<void> {
  // Screencast frames may arrive smaller than viewport × scale, so the
  // sidebar is cropped as a share of the width, not in pixels.
  const side = `iw*${SIDEBAR_CSS_PX}/${VIEWPORT.width}`;
  const crop = `crop=iw-${side}:ih:${side}:0,scale=${OUTPUT_WIDTH}:-2`;
  await ffmpeg(
    ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', crop, '-c:v', 'libvpx', '-b:v', '2M', '-auto-alt-ref', '0', '-an', join(OUT_DIR, 'hero-review.webm')],
    (stdin) => {
      let f = 0;
      for (let t = 0; t <= duration; t += 1000 / FPS) {
        while (f + 1 < frames.length && (frames[f + 1]?.at ?? Infinity) <= t) f++;
        const frame = frames[f];
        if (frame) stdin.write(frame.jpeg);
      }
    },
  );
  for (const [name, frame] of [['hero-review-poster.png', frames[0]], ['hero-review-final.png', frames.at(-1)]] as const) {
    if (!frame) continue;
    await ffmpeg(['-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-vf', crop, '-frames:v', '1', join(OUT_DIR, name)], (stdin) => stdin.write(frame.jpeg));
  }
  writeFileSync(join(OUT_DIR, 'hero-review.json'), JSON.stringify({ recordedAt: new Date().toISOString(), durationMs: duration, frames: frames.length }, null, 2));
}

// Playwright's ffmpeg build has no pipe protocol, so the JPEG stream is
// written to a temporary file and read back with the image2pipe demuxer.
function ffmpeg(args: string[], feed: (out: { write: (chunk: Buffer) => void }) => void): Promise<void> {
  const chunks: Buffer[] = [];
  feed({ write: (chunk) => chunks.push(chunk) });
  const input = join(mkdtempSync(join(tmpdir(), 'bb-hero-frames-')), 'frames.mjpeg');
  writeFileSync(input, Buffer.concat(chunks));
  const withInput = args.map((arg) => (arg === '-' ? input : arg));
  return new Promise((resolve, reject) => {
    const proc = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', ...withInput], { stdio: ['ignore', 'ignore', 'inherit'] });
    proc.on('error', reject);
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
  });
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required.`);
  return value;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    process.stderr.write(`capture:hero failed: ${error instanceof Error ? error.message : 'unknown'}\n`);
    process.exit(1);
  });
