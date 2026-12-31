// 언어 고르기. text는 지금 언어의 글, tr은 방 안 팻말에 그리는 글자, pick은 언어마다 다른 값을 고를 때 쓴다
import ko from './ko.js';
import en from './en.js';
import { SIGNS } from './signs.js';
export const LANGS = [['ko', '한국어'], ['en', 'English']];
export let text = ko, lang = 'ko';
export const setText = l => { lang = l === 'en' ? 'en' : 'ko'; text = lang === 'en' ? en : ko; document.documentElement.lang = lang; document.title = text.ui.title; };
export const guess = () => /^ko/i.test(navigator.language || 'ko') ? 'ko' : 'en';
export const pick = (k, e) => lang === 'en' ? e : k;
export const tr = s => lang === 'en' && Object.hasOwn(SIGNS, s) ? SIGNS[s] : s;
