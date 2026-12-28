// Renders instrument samples and effects off the main thread. The engine falls back to time-sliced rendering if workers are unavailable.
import { renderSample } from './dsp.js';
import { renderSfx } from './sfx.js';
self.onmessage = e => { const key = e.data; try { const [k, a, b] = key.split('/'), r = k === 'sfx' ? renderSfx(a, +b) : renderSample(key); self.postMessage({ key, ...r }, r.ch.map(c => c.buffer)); } catch (err) { self.postMessage({ key, error: String(err) }); } };
self.postMessage({ ready: true });
