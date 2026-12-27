// Uno "schermo finto": quel poco di browser che serve al gioco per partire dentro Node. Non disegna e non suona niente.

const nothing = () => undefined;

/** Pixel vuoti, sempre gli stessi per ogni misura (rifarli ogni volta occuperebbe molta memoria). */
const blanks = new Map();
function blankPixels(width, height) {
  const size = width * height * 4;
  if (!blanks.has(size)) blanks.set(size, new Uint8ClampedArray(size));
  return { width, height, data: blanks.get(size) };
}

/** Il "pennello": accetta qualunque comando di disegno e non fa nulla. */
function fakeContext(canvas) {
  const special = {
    canvas,
    measureText: (text) => ({ width: String(text).length * 10, actualBoundingBoxAscent: 16, actualBoundingBoxDescent: 4 }),
    getImageData: (_x, _y, w, h) => blankPixels(w, h),
    createImageData: (w, h) => blankPixels(w, h),
    createLinearGradient: () => ({ addColorStop: nothing }),
    createRadialGradient: () => ({ addColorStop: nothing }),
    createPattern: () => ({}),
  };
  return new Proxy(special, {
    get: (o, key) => (key in o ? o[key] : nothing),
    set: (o, key, value) => {
      o[key] = value;
      return true;
    },
  });
}

class FakeElement {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase();
    this.style = {};
    this.children = [];
    this.width = 1280;
    this.height = 720;
    this.parentNode = null;
  }
  getContext(kind) {
    if (kind !== '2d') return null;
    return (this.context ??= fakeContext(this));
  }
  appendChild(el) {
    this.children.push(el);
    el.parentNode = this;
    return el;
  }
  removeChild(el) {
    this.children = this.children.filter((c) => c !== el);
    return el;
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, right: 1280, bottom: 720, width: 1280, height: 720, x: 0, y: 0 };
  }
  canPlayType() {
    return '';
  }
  toDataURL() {
    return '';
  }
}
for (const m of ['addEventListener', 'removeEventListener', 'setAttribute', 'removeAttribute', 'focus', 'remove', 'insertBefore', 'dispatchEvent']) {
  FakeElement.prototype[m] = nothing;
}

/** Un'immagine che "si carica" subito, piccola e vuota. */
class FakeImage extends FakeElement {
  constructor() {
    super('img');
    this.width = this.height = this.naturalWidth = this.naturalHeight = 32;
  }
  get src() {
    return this.source;
  }
  set src(value) {
    this.source = value;
    queueMicrotask(() => this.onload?.({}));
  }
}

/** Mette lo schermo finto al posto del browser. Restituisce un orologio finto, da mandare avanti a mano. */
export function installFakeScreen() {
  const clock = { now: 1_000_000 };
  const store = new Map();
  const body = new FakeElement('body');
  const put = (name, value) => Object.defineProperty(globalThis, name, { value, writable: true, configurable: true });

  put('window', globalThis);
  put('self', globalThis);
  put('document', {
    body,
    documentElement: new FakeElement('html'),
    readyState: 'complete',
    hidden: false,
    fonts: { load: async () => [] },
    addEventListener: nothing,
    removeEventListener: nothing,
    createElement: (tag) => (tag === 'img' ? new FakeImage() : new FakeElement(tag)),
    createElementNS: (_ns, tag) => new FakeElement(tag),
    getElementById: () => null,
    querySelector: () => null,
    elementFromPoint: () => null,
  });
  put('navigator', { userAgent: 'Simulazione', platform: '', maxTouchPoints: 0, language: 'it' });
  put('location', { search: '', href: 'http://localhost/', protocol: 'http:', hostname: 'localhost', origin: 'http://localhost' });
  put('screen', { width: 1280, height: 720, orientation: { type: 'landscape-primary', addEventListener: nothing } });
  put('innerWidth', 1280);
  put('innerHeight', 720);
  put('devicePixelRatio', 1);
  put('scrollX', 0);
  put('scrollY', 0);
  put('addEventListener', nothing);
  put('removeEventListener', nothing);
  put('matchMedia', () => ({ matches: false, addEventListener: nothing, removeEventListener: nothing, addListener: nothing }));
  put('focus', nothing);
  // il gioco non va avanti da solo: i fotogrammi li fa passare chi simula
  put('requestAnimationFrame', () => 0);
  put('cancelAnimationFrame', nothing);
  put('Image', FakeImage);
  put('HTMLElement', FakeElement);
  put('HTMLCanvasElement', FakeElement);
  put('HTMLImageElement', FakeImage);
  put('HTMLVideoElement', class {});
  put('CanvasRenderingContext2D', class {});
  put('Element', FakeElement);
  put('localStorage', {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => void store.set(k, String(v)),
    removeItem: (k) => void store.delete(k),
  });
  Date.now = () => clock.now;
  performance.now = () => clock.now;
  return clock;
}

/** Numeri a caso sempre uguali per lo stesso seme: così una simulazione si può rifare identica. */
export function useSeed(seed) {
  let a = seed >>> 0;
  Math.random = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
