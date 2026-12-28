import D from '../data/durations.json';
const d = D as Record<string, number>;
export const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
export type Round = {i: number; start: number; end: number; count: number; reveal: number; qAt: number; aAt: number};
export const ROUNDS: Round[] = [];
export const MID = {start: 0, end: 0, s1: 0}; // quick comment stop after question 5
export const PREV_AT = {start: 0, say: 0, end: 0}; // previous answer, just before question 10
export let SHARE = 0; // share + follow prompt at the very end
let t = 0; // question 1 is on screen from the first frame
for (let i = 1; i <= 10; i++) {
  if (i === 10) {PREV_AT.start = t; PREV_AT.say = t + f(0.2); PREV_AT.end = t + f(d.prev + 0.9); t = PREV_AT.end;}
  const qAt = t + f(i === 1 ? 0.1 : 0.3), count = qAt + f(d['q' + i] + 0.2);
  const last = i === 10;
  const reveal = last ? count : count + 3 * FPS;
  const aAt = reveal + f(0.15);
  if (last) SHARE = aAt + f(d.a10 + 0.35);
  const end = last ? SHARE + f(d.share + 1.2) : aAt + f( Math.max(d['a' + i] + 0.5, 2.7));
  ROUNDS.push({i: i - 1, start: t, end, count, reveal, qAt, aAt});
  t = end;
  if (i === 5) {MID.start = t; MID.s1 = t + f(0.25); MID.end = MID.s1 + f(d.mid + 1.1); t = MID.end;}
}
export const TOTAL = t;
export const CLIPS = [{id: 'prev', at: PREV_AT.say}, {id: 'mid', at: MID.s1}, {id: 'share', at: SHARE}, ...ROUNDS.flatMap(r => [{id: 'q' + (r.i + 1), at: r.qAt}, {id: 'a' + (r.i + 1), at: r.aAt}])];
