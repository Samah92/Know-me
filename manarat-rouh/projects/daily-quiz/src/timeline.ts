import D from '../data/durations.json';
const d = D as Record<string, number>;
export const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
export type Round = {i: number; start: number; end: number; count: number; reveal: number; qAt: number; aAt: number};
export const HOOK_END = f(0.2 + d.hook + 0.35);
export const ROUNDS: Round[] = [];
export const MID = {start: 0, end: 0, s1: 0, s2: 0}; // comment stop after question 5
export const PREV_AT = {start: HOOK_END, say: HOOK_END + f(0.25), end: HOOK_END + f(d.prev + 1.0)}; // previous answer
let t = PREV_AT.end;
for (let i = 1; i <= 10; i++) {
  const qAt = t + f(0.3), count = qAt + f(d['q' + i] + 0.2);
  const last = i === 10;
  const reveal = last ? count : count + 3 * FPS;
  const aAt = reveal + f(0.15);
  const end = aAt + f(last ? d.a10 + 1.3 : Math.max(d['a' + i] + 0.5, 2.7));
  ROUNDS.push({i: i - 1, start: t, end, count, reveal, qAt, aAt});
  t = end;
  if (i === 5) {MID.start = t; MID.s1 = t + f(0.3); MID.s2 = MID.s1 + f(d.mid1 + 0.5); MID.end = MID.s2 + f(d.mid2 + 0.6); t = MID.end;}
}
export const TOTAL = t;
export const CLIPS = [{id: 'hook', at: f(0.2)}, {id: 'prev', at: PREV_AT.say}, {id: 'mid1', at: MID.s1}, {id: 'mid2', at: MID.s2}, ...ROUNDS.flatMap(r => [{id: 'q' + (r.i + 1), at: r.qAt}, {id: 'a' + (r.i + 1), at: r.aAt}])];
