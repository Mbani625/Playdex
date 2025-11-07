export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function debounce(fn, delay = 300) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}

export function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

export class Emitter {
  constructor() {
    this.m = new Map();
  }
  on(ev, cb) {
    (this.m.get(ev) ?? this.m.set(ev, []).get(ev)).push(cb);
  }
  emit(ev, data) {
    (this.m.get(ev) || []).forEach((cb) => cb(data));
  }
}

export function uid() {
  return Math.random().toString(36).slice(2);
}
