// 저장: 기기 안(localStorage)에만 남긴다. 막혀 있으면 조용히 메모리로만 돈다
const KEY = 'escape-worlds:v1';
export const save = {
  d: { opt: { sound: true, sens: 1, dots: true, stick: true, calm: false }, themes: {}, ach: {}, last: null, stat: { time: 0, hints: 0, solved: 0, clears: 0 } },
  load(extra) {
    let raw = null; try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
    if (!raw && extra && extra.themes) raw = extra;
    if (raw) { Object.assign(this.d.opt, raw.opt); Object.assign(this.d.stat, raw.stat); this.d.themes = raw.themes || {}; this.d.ach = raw.ach || {}; this.d.last = raw.last || null; }
  },
  put() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) { } },
  theme(id) { return this.d.themes[id] ||= { stages: {}, open: 1, log: [], cur: null }; },
  wipe(id) { delete this.d.themes[id]; this.put(); }
};
