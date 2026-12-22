import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import {
  Book, Bottle, Bowl, Bread, Bed, C, Coins, Cup, Drop, G, Gift, Glow, Heart3D, Jug, Lantern, Medal, Plate, Pulse,
  Rays, SH, Shoes, Spark, Stone, TOTAL, Table, World3D, fontCss, phase, ramp, rnd, s2f, sp, useFonts, wt,
} from './kit';
import { Captions, Card, ChapterBar, Chip, HookText, Roundel, Scene, Stamp } from './ui';

const CAMZ = 960 / Math.tan((15 * Math.PI) / 180); // fov 30 → 1 unit = 1 px at z = 0

const Rig: React.FC<{ t: number }> = ({ t }) => {
  const { camera } = useThree();
  const ph = phase(t);
  camera.position.set(Math.sin(ph * 3) * 26, Math.cos(ph * 2) * 18, CAMZ);
  camera.lookAt(0, 0, 0);
  return null;
};

/** 3D twin of <Scene>: same slide timing, plus a turn of the diorama so its thickness catches the light */
const S3: React.FC<{ t: number; from: number; to: number; dir: number; children: React.ReactNode }> = ({ t, from, to, dir, children }) => {
  if (t < from - 2 || t > to + 14) return null;
  const inn = sp(t, from - 2, 16), out = ramp(t, to, to + 12);
  const x = (1 - inn) * 1100 * dir - out * 1150 * dir;
  return <group position={[x, 0, 0]} rotation={[0, (1 - inn) * 0.55 * dir - out * 0.45 * dir, 0]}>{children}</group>;
};

/** sparks rising from a point (reward going up to Allah, never shown) */
const Rise: React.FC<{ t: number; at: number; n?: number; spread?: number; h?: number }> = ({ t, at, n = 16, spread = 170, h = 620 }) => (
  t < at ? null : (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const k = ((t - at - i * 2.2) / 55);
        if (k <= 0 || k >= 1.6) return null;
        const kk = k % 1;
        return <Spark key={i} pos={[(rnd(i + 11) - 0.5) * spread + Math.sin(kk * 6 + i) * 20, 40 + kk * h, 40 + rnd(i) * 60]} s={0.35 + rnd(i + 4) * 0.35} o={Math.sin(kk * Math.PI)} />;
      })}
    </>
  )
);

/** a small two-sided compare card (HTML) */
const Compare: React.FC<{ t: number; at: number; x: number; head: string; quote: string; foot: string; gold?: boolean }> = ({ t, at, x, head, quote, foot, gold }) => {
  const s = sp(t, at, 12); if (s <= 0.02) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 640, width: 430, transform: `translate(-50%,-50%) scale(${s * (gold ? 1.06 : 1)}) rotate(${gold ? 2 : -2}deg)`, filter: SH, direction: 'rtl', textAlign: 'center' }}>
      <div style={{ background: gold ? C.gold : C.cream, borderRadius: 24, padding: '20px 20px 22px', border: gold ? `5px solid ${C.goldL}` : `3px solid ${C.b3}` }}>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 40, color: gold ? C.ink : C.b1 }}>{head}</div>
        <div style={{ fontFamily: 'El Messiri', fontWeight: 700, fontSize: 54, color: C.ink, lineHeight: 1.3, margin: '8px 0' }}>{quote}</div>
        <div style={{ fontFamily: 'Tajawal', fontWeight: 800, fontSize: 36, color: gold ? C.ink : C.greyD }}>{foot}</div>
      </div>
    </div>
  );
};

export const Video: React.FC = () => {
  useFonts();
  const t = useCurrentFrame();
  const ph = phase(t);
  const beat = Math.max(0, Math.sin(t / 4)) * 0.5;

  // ── beats (every one on a spoken word) ──
  const B = {
    itab: wt('عتاب'), sahih: wt('الصحيح'), taam: wt('وتأملوا'), abdi1: wt('عبدي', 1),
    wahuwa: wt('وهو'), istatamak: wt('استطعمك'), falam2: wt('فلم', 2), atamtahu: wt('أطعمته'), wajadta1: wt('لوجدت', 1), thawab: wt('الثواب', 1),
    maa: wt('الماء'), fayaqul2: wt('فيقول', 2), tasqihi: wt('تسقه'), saqaytahu: wt('سقيته'), wajadta3: wt('لوجدت', 3),
    thalitha: wt('التالتة'), abdi5: wt('عبدي', 5), naqs: wt('نقص'), marid2: wt('مرض', 2), wajadtani1: wt('لوجدتني', 1),
    farq: wt('الفرق'), ula: wt('الأولى'), marad: wt('المرض'),
    arsh: wt('عرشه'), lakin: wt('لكن'), bala1: wt('البلاء', 1), maiyya: wt('معية'), faqat: wt('فقط'),
    wallah1: wt('والله', 1), munk1: wt('المنكسرة', 1), munk2: wt('المنكسرة', 2), inkasara: wt('انكسر'), fasabar: wt('فصبر'), kana: wt('كان', 1), mana2: wt('معنى', 2),
    yaqul7: wt('يقول', 7), mumkin: wt('ممكن'), musiba: wt('المصيبة'), sakina: wt('السكينة'), yarbit: wt('يربط'), inna1: wt('إنا', 1),
    yasbir: wt('يصبر', 1), mada: wt('ماذا', 1), wama: wt('وما'), billah3: wt('بالله', 3),
    mahd: wt('محض'), inna2: wt('إنا', 2), milk: wt('ملك'), tamlik: wt('تملك'), shahid: wt('شاهد'),
    talha: wt('طلحة'), ibnih: wt('ابنه'), sulaym: wt('سليم'), ariya1: wt('عارية', 1), istarad: wt('استرد'), wadia: wt('وديعته'),
    sihhati: wt('صحتي'), waladi: wt('ولدي'), mali: wt('مالي'), markazi: wt('مركزي'), amlik: wt('أملكه'), aatak2: wt('أعطاك', 2), akhadh: wt('وأخذه'), litasbir: wt('لتصبر'),
    innama: wt('إنما'), bighayr: wt('بغير'), yuqaddir: wt('يقدر'),
  };
  const sc = {
    A: [s2f(0.5), s2f(12.85)], B: [s2f(12.85), s2f(42.3)], C: [s2f(42.3), s2f(57.45)], D: [s2f(57.45), s2f(77.55)],
    E: [s2f(77.55), s2f(89.1)], F: [s2f(89.1), s2f(105.7)], G: [s2f(105.7), s2f(126.8)], H: [s2f(126.8), s2f(143.75)],
    I: [s2f(143.75), s2f(155.1)], J: [s2f(155.1), s2f(174.15)], K: [s2f(174.15), s2f(187.25)], L: [s2f(187.25), s2f(208.85)], M: [s2f(208.85), s2f(218.4)],
  };
  const endAt = s2f(218.95);
  const hook = Math.max(1 - ramp(t, 6, 22), ramp(t, endAt, TOTAL - 1));

  // lighting by meaning: the sky warms when the servant finds Allah's closeness
  const K: [number, number][] = [
    [0, 0.35], [sc.A[0] + 20, 0], [B.sahih, 0.15], [B.taam, 0.05], [B.wajadta1, 0.1], [B.wajadta1 + 25, 0.45], [sc.B[1], 0.1],
    [B.wajadta3, 0.1], [B.wajadta3 + 25, 0.4], [sc.C[1] + 5, 0], [B.wajadtani1, 0], [B.wajadtani1 + 25, 0.8], [sc.E[1], 0.6],
    [B.bala1, 0.05], [B.maiyya + 25, 0.5], [B.munk1, 0.1], [B.munk1 + 12, 0], [B.fasabar, 0], [B.kana + 25, 1], [B.musiba, 0.85],
    [B.musiba + 20, 0.2], [B.sakina + 30, 0.85], [sc.H[1], 0.5], [B.billah3 + 25, 0.75], [sc.J[0] + 20, 0.4], [B.istarad + 25, 0.65],
    [sc.L[0] + 20, 0.3], [B.akhadh + 30, 0.5], [B.bighayr, 0.6], [B.bighayr + 25, 1], [endAt, 1], [TOTAL - 1, 0.35],
  ];
  const warm = interpolate(t, K.map((k) => k[0]), K.map((k) => k[1]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const chap = t < sc.B[0] ? -1 : t < sc.C[0] ? 0 : t < sc.D[0] ? 1 : t < sc.F[0] ? 2 : t < sc.I[0] ? 3 : t < sc.K[0] ? 4 : 5;

  // per-scene values
  const breadK = ramp(t, B.atamtahu, B.atamtahu + 20);
  const fill = ramp(t, B.saqaytahu, B.saqaytahu + 30);
  const pour = ramp(t, B.saqaytahu - 12, B.saqaytahu) * (1 - ramp(t, B.saqaytahu + 34, B.saqaytahu + 46));
  const lampD = ramp(t, B.wajadtani1 - 4, B.wajadtani1 + 16);
  const crack = Math.max(ramp(t, B.munk1, B.munk1 + 12) * 0.7, ramp(t, B.inkasara, B.inkasara + 10)) * (1 - ramp(t, B.fasabar, B.fasabar + 20));
  const seam = ramp(t, B.fasabar + 4, B.fasabar + 24);
  const litG = ramp(t, B.kana - 4, B.kana + 16);
  const stonesH = ramp(t, B.musiba - 4, B.musiba + 14) * (1 - ramp(t, B.sakina, B.sakina + 25));
  const litH = 1 - 0.6 * stonesH;
  const band = ramp(t, B.yarbit, B.yarbit + 22);
  const lampI = ramp(t, B.billah3 - 4, B.billah3 + 16);
  const giftUp = ramp(t, B.istarad, B.istarad + 40);
  const items = [B.sihhati, B.waladi, B.mali, B.markazi];
  const away = ramp(t, B.akhadh, B.akhadh + 45);
  const allGlow = ramp(t, B.amlik, B.amlik + 12) * (1 - away);

  return (
    <AbsoluteFill style={{ background: C.night0 }}>
      <style>{fontCss}</style>
      <ThreeCanvas width={1080} height={1920} flat shadows camera={{ fov: 30, position: [0, 0, CAMZ], near: 50, far: 9000 }} gl={{ antialias: true }}>
        <Rig t={t} />
        <ambientLight intensity={1.35 + warm * 0.4} color={'#cfe6dc'} />
        <hemisphereLight args={['#fff3d6', '#0c201c', 0.7]} />
        <directionalLight position={[700, 1100, 2200]} intensity={2.3} color={'#fff6e4'} castShadow
          shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-camera-left={-1100} shadow-camera-right={1100}
          shadow-camera-top={1300} shadow-camera-bottom={-1300} shadow-camera-near={100} shadow-camera-far={6000} />
        <World3D t={t} warm={warm} />

        {/* HOOK (frame 0 and the end): the sick-bed with the lit lantern, bread and water */}
        {hook > 0.001 && (
          <group position={[0, -(1 - hook) * 700, 0]} scale={[Math.max(0.001, hook), Math.max(0.001, hook), Math.max(0.001, hook)]}>
            <G x={560} y={1010} z={-80}><Glow r={520} o={0.8} /><Rays r={420} o={0.45} rot={0} n={18} pos={[0, 0, -60]} /></G>
            <G x={470} y={1200} rx={0.18} ry={-0.55} s={1.05}><Bed /></G>
            <G x={850} y={1260} rx={0.12} ry={-0.4} s={0.95}><Table /><group position={[-30, 127, 0]}><Lantern lit={1} /></group><group position={[60, 127, 20]}><Cup fill={0.7} /></group></G>
            <G x={200} y={1300} z={180} rx={0.35} s={0.78}><Plate /><Bread /></G>
          </group>
        )}

        {/* A — the hadith qudsi: an open book, a lantern */}
        <S3 t={t} from={sc.A[0]} to={sc.A[1]} dir={1}>
          <G x={540} y={1000} z={-40}><Glow r={380} o={0.5 * ramp(t, B.sahih, B.sahih + 15)} /></G>
          <G x={500} y={1040} rx={0.95} ry={-0.12} s={1.05 * sp(t, sc.A[0] + 4)}><Book open={sp(t, sc.A[0] + 14)} /></G>
          <G x={860} y={1130} ry={-0.3} s={0.95 * sp(t, sc.A[0] + 10)}><Lantern lit={0.3 + 0.7 * ramp(t, B.sahih, B.sahih + 15)} /></G>
          <G x={500} y={900}><Rise t={t} at={B.sahih} n={10} spread={300} h={420} /></G>
        </S3>

        {/* B — food: bread on a plate, an empty bowl */}
        <S3 t={t} from={sc.B[0]} to={sc.B[1]} dir={-1}>
          {(() => {
            const shift = ramp(t, B.istatamak - 6, B.istatamak + 10);
            const px = 540 - 230 * shift;
            const bx = -230 + 470 * breadK, by = 25 + Math.sin(breadK * Math.PI) * 220 + breadK * 30;
            return (
              <>
                <G x={540} y={1060} z={-60}><Glow r={360} o={0.85 * ramp(t, B.wajadta1, B.wajadta1 + 20) * (1 - ramp(t, sc.B[1] - 20, sc.B[1]))} /></G>
                <G x={px} y={1150} rx={0.32} ry={Math.sin(t / 40) * 0.15} s={sp(t, sc.B[0] + 2)}><Plate />{breadK < 0.01 && <Bread />}</G>
                <G x={770} y={1150} rx={0.32} s={sp(t, B.istatamak)}>
                  <Bowl c={B.falam2 <= t && t < B.atamtahu ? C.greyD : C.b5} />
                </G>
                {breadK >= 0.01 && <G x={540} y={1150} rx={0.32}><group position={[bx + 230 * (1 - shift) * 0, by, 0]} rotation={[0, 0, breadK * Math.PI * 2]} scale={[1 - 0.28 * breadK, 1 - 0.28 * breadK, 1 - 0.28 * breadK]}><Bread /></group></G>}
                <G x={770} y={1090}><Rise t={t} at={B.wajadta1} n={18} /></G>
              </>
            );
          })()}
        </S3>

        {/* C — water: jug pours into the empty cup */}
        <S3 t={t} from={sc.C[0]} to={sc.C[1]} dir={1}>
          <G x={540} y={690} z={60} s={1.6 * sp(t, B.maa) * (1 - ramp(t, B.fayaqul2, B.fayaqul2 + 12))} ry={ph * 40}><Drop /></G>
          <G x={330} y={1150} rx={0.2} rz={-0.9 * pour} s={sp(t, sc.C[0] + 4)}><group position={[0, 0, 0]}><Jug /></group></G>
          <G x={720} y={1170} rx={0.2} s={sp(t, sc.C[0] + 8)}><Cup fill={fill} /></G>
          {pour > 0.2 && [0, 1, 2, 3].map((i) => {
            const k = ((t / 6 + i / 4) % 1);
            return <G key={i} x={600 + k * 60} y={930 + k * 160} z={30} s={0.45}><Drop /></G>;
          })}
          <G x={540} y={1060} z={-60}><Glow r={360} o={0.85 * ramp(t, B.wajadta3, B.wajadta3 + 20)} /></G>
          <G x={720} y={1040}><Rise t={t} at={B.wajadta3} n={16} /></G>
        </S3>

        {/* D — illness: a bed, medicine, and the lantern that lights up: «لوجدتني عنده» */}
        <S3 t={t} from={sc.D[0]} to={sc.D[1]} dir={-1}>
          <G x={560} y={1060} z={-80}><Glow r={560} o={0.9 * lampD} /><Rays r={440} o={0.45 * lampD} rot={t / 160} n={18} pos={[0, 0, -60]} /></G>
          <G x={430} y={1200} rx={0.18} ry={-0.55} s={sp(t, sc.D[0] + 2)}><Bed /></G>
          <G x={850} y={1250} rx={0.12} ry={-0.4} s={0.95 * sp(t, sc.D[0] + 8)}>
            <Table /><group position={[-40, 127, 0]}><Lantern lit={0.12 + 0.88 * lampD} /></group><group position={[62, 127, 24]}><Bottle /></group>
          </G>
        </S3>

        {/* E — the difference: reward with Me ↔ you would have found Me with him */}
        <S3 t={t} from={sc.E[0]} to={sc.E[1]} dir={1}>
          <G x={290} y={1150} rx={0.3} s={0.62 * sp(t, B.ula)}><group position={[-80, 0, 0]}><Plate /><Bread /></group><group position={[130, 0, 30]} scale={[0.85, 0.85, 0.85]}><Cup fill={0.8} /></group></G>
          <G x={800} y={1000} z={-60}><Glow r={330} o={0.85 * sp(t, B.marad)} /></G>
          <G x={800} y={1170} rx={0.18} ry={-0.55} s={0.6 * sp(t, B.marad)}><Bed /><group position={[300, 0, 40]}><Table /><group position={[0, 127, 0]}><Lantern lit={1} /></group></group></G>
        </S3>

        {/* F — Allah above His Throne, distinct from creation; yet a special closeness in affliction */}
        <S3 t={t} from={sc.F[0]} to={sc.F[1]} dir={-1}>
          {(() => {
            const k = sp(t, sc.F[0] + 4);
            const m = ramp(t, B.maiyya - 4, B.maiyya + 16);
            return (
              <>
                <G x={540} y={980} z={-60}><Glow r={420} o={0.8 * m} /></G>
                <G x={520} y={1000} s={1.5 * k} ry={Math.sin(t / 30) * 0.2}><Heart3D lit={0.15 + 0.6 * m} beat={m * beat} /></G>
                {[0, 1, 2, 3, 4].map((i) => {
                  const fall = sp(t, B.bala1 + i * 4, 10);
                  return <G key={i} x={260 + i * 140} y={1240 - (1 - fall) * 900} z={60 + rnd(i) * 80} rx={i} ry={i * 2} s={fall > 0.01 ? 1 : 0}><Stone r={30 + rnd(i + 9) * 34} /></G>;
                })}
                <G x={860} y={1210} s={0.75 * sp(t, sc.F[0] + 12)}><Lantern lit={0.1 + 0.9 * m} /></G>
              </>
            );
          })()}
        </S3>

        {/* G — broken hearts: crack, then the gold (kintsugi) repair when he is patient */}
        <S3 t={t} from={sc.G[0]} to={sc.G[1]} dir={1}>
          <G x={540} y={960} z={-70}><Glow r={480} o={0.95 * litG} /><Rays r={400} o={0.5 * litG} rot={t / 150} n={16} pos={[0, 0, -60]} /></G>
          <G x={540} y={980} s={1.9 * sp(t, sc.G[0] + 2)} ry={Math.sin(t / 36) * 0.22}><Heart3D lit={0.05 + 0.95 * litG} beat={litG * beat} crack={crack} seam={seam} /></G>
          {Array.from({ length: 10 }).map((_, i) => {
            const k = ((t - B.kana) / 70 + rnd(i)) % 1;
            return t < B.kana ? null : <Spark key={i} pos={[(rnd(i + 20) - 0.5) * 520, -120 + k * 520, 120]} s={0.35 + rnd(i) * 0.3} o={Math.sin(k * Math.PI) * litG} />;
          })}
        </S3>

        {/* H — tranquillity descends, the heart is bound firm */}
        <S3 t={t} from={sc.H[0]} to={sc.H[1]} dir={-1}>
          <G x={540} y={1000} z={-70}><Glow r={460} o={0.85 * litH} /></G>
          <G x={540} y={1010} s={1.55 * sp(t, sc.H[0] + 2)} ry={Math.sin(t / 36) * 0.2}>
            <Heart3D lit={litH} beat={litH * beat} seam={1} />
            {band > 0.01 && <mesh rotation={[1.25, 0, 0.12]} scale={[1.6 - 0.55 * band, 1.6 - 0.55 * band, 1.6 - 0.55 * band]} position={[0, -12, 0]}><torusGeometry args={[118, 9, 14, 64]} /><meshStandardMaterial color={C.gold} emissive={C.gold} emissiveIntensity={0.7 * band} roughness={0.4} metalness={0.3} transparent opacity={band} /></mesh>}
          </G>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const fall = sp(t, B.musiba + i * 3, 9);
            const s = fall > 0.01 ? 1 - ramp(t, B.sakina + i * 3, B.sakina + 20 + i * 3) : 0;
            return <G key={i} x={300 + (i % 3) * 240 + (i > 2 ? 120 : 0)} y={(i > 2 ? 1230 : 760) - (1 - fall) * 900} z={100} rx={i} ry={i * 1.7} s={s}><Stone r={34 + rnd(i + 3) * 30} /></G>;
          })}
          {t >= B.sakina && Array.from({ length: 22 }).map((_, i) => {
            const k = ((t - B.sakina) / 80 + rnd(i + 30)) % 1;
            return <Spark key={i} pos={[(rnd(i + 40) - 0.5) * 900, 820 - k * 900, 150]} s={0.3 + rnd(i) * 0.3} o={Math.sin(k * Math.PI) * 0.95} />;
          })}
        </S3>

        {/* I — your patience is only through Allah: the lantern lights the heart */}
        <S3 t={t} from={sc.I[0]} to={sc.I[1]} dir={1}>
          <G x={560} y={1020} z={-70}><Glow r={460} o={0.85 * lampI} /></G>
          <G x={390} y={1030} s={1.2 * sp(t, sc.I[0] + 2)} ry={0.25}><Heart3D lit={0.3 + 0.7 * lampI} beat={lampI * beat} seam={1} /></G>
          <G x={790} y={1220} ry={-0.3} s={1.05 * sp(t, sc.I[0] + 8)}><Lantern lit={0.2 + 0.8 * lampI} /></G>
        </S3>

        {/* J — «إنا لله»: sparks circle and return to the centre */}
        <S3 t={t} from={sc.J[0]} to={sc.J[1]} dir={-1}>
          {(() => {
            const r = ramp(t, B.inna2 - 6, B.inna2 + 20);
            return (
              <>
                <G x={540} y={1040} z={-70}><Glow r={380} o={0.5 + 0.4 * r} /></G>
                <G x={540} y={1050} s={1.25 * sp(t, sc.J[0] + 2)} ry={Math.sin(t / 34) * 0.25}><Heart3D lit={0.75} seam={1} beat={beat * 0.6} /></G>
                <G x={540} y={1040}>
                  {Array.from({ length: 18 }).map((_, i) => {
                    const a = (i / 18) * Math.PI * 2 + t / 30;
                    const rad = 360 * (1 - 0.75 * ((t / 90 + i / 18) % 1) * r);
                    return <Spark key={i} pos={[Math.cos(a) * rad, Math.sin(a) * rad * 0.8, 80]} s={0.4} o={0.4 + 0.6 * r} />;
                  })}
                </G>
              </>
            );
          })()}
        </S3>

        {/* K — Abu Talha and Umm Sulaym (names only): the son was a trust, Allah took back His deposit */}
        <S3 t={t} from={sc.K[0]} to={sc.K[1]} dir={1}>
          <G x={540} y={1100 - giftUp * 420} z={-60}><Glow r={360} o={0.4 * sp(t, B.ibnih) + 0.5 * giftUp} /></G>
          <G x={540} y={1210 - giftUp * 420} rx={0.22} ry={t / 50} s={1.05 * sp(t, B.ibnih) * (1 - 0.5 * giftUp)}><Gift /></G>
          <G x={540} y={1000 - giftUp * 300}><Rise t={t} at={B.istarad} n={14} spread={260} /></G>
        </S3>

        {/* L — everything is a loan: health, child, wealth, status */}
        <S3 t={t} from={sc.L[0]} to={sc.L[1]} dir={-1}>
          {[
            [300, 700, <><Heart3D lit={0.5} beat={beat * 0.5} /><Pulse k={1} /></>, 0.95],
            [790, 720, <Shoes />, 1.15],
            [300, 1060, <Coins />, 1.05],
            [790, 1060, <group position={[0, 60, 0]}><Medal /></group>, 0.85],
          ].map(([x, y, el, s], i) => {
            const k = sp(t, items[i] - 4);
            return (
              <React.Fragment key={i}>
                <G x={x as number} y={(y as number) - away * 700} z={-40}><Glow r={200} o={0.8 * allGlow + 0.5 * away} /></G>
                <G x={x as number} y={(y as number) + 60 - away * 760} rx={0.25} ry={Math.sin(t / 30 + i) * 0.3} s={(s as number) * k * (1 - 0.6 * away)}>{el as React.ReactNode}</G>
              </React.Fragment>
            );
          })}
          <G x={540} y={1000}><Rise t={t} at={B.akhadh} n={20} spread={600} h={800} /></G>
        </S3>

        {/* M — reward without measure */}
        <S3 t={t} from={sc.M[0]} to={sc.M[1]} dir={1}>
          {(() => {
            const r = ramp(t, B.bighayr - 6, B.bighayr + 14);
            return (
              <>
                <G x={540} y={1040} z={-80}><Glow r={520} o={0.9} /><Rays r={440} o={0.5} rot={t / 140} n={18} pos={[0, 0, -60]} /></G>
                <G x={540} y={1060} s={1.45 * sp(t, sc.M[0] + 2)} ry={Math.sin(t / 34) * 0.22}><Heart3D lit={1} beat={beat} seam={1} /></G>
                {r > 0.01 && Array.from({ length: 40 }).map((_, i) => {
                  const k = ((t - B.bighayr) / 60 + rnd(i + 70)) % 1;
                  return (
                    <G key={i} x={60 + rnd(i + 50) * 960} y={180 + k * 1300} z={60 + rnd(i) * 200} rx={t / 8 + i} ry={t / 11 + i} s={r * (0.7 + rnd(i + 2) * 0.5)}>
                      <mesh castShadow><cylinderGeometry args={[30, 30, 8, 28]} /><meshStandardMaterial color={C.gold} emissive={C.gold} emissiveIntensity={0.35} roughness={0.45} metalness={0.35} /></mesh>
                    </G>
                  );
                })}
              </>
            );
          })()}
        </S3>
      </ThreeCanvas>

      {/* ─── HTML layers ─── */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(8,24,20,${0.55 * hook}) 0%, rgba(8,24,20,0) 40%, rgba(8,24,20,0) 70%, rgba(8,24,20,${0.5 * hook}) 100%)` }} />

      <Scene t={t} from={sc.A[0]} to={sc.A[1]} dir={1}>
        <Chip t={t} at={B.itab} until={B.taam - 6} x={540} y={300} rot={-2}>عتابٌ ربّانيٌّ لطيف</Chip>
        <Card t={t} at={B.sahih} until={B.taam - 6} y={500} quran={false} size={58} text="حديثٌ قدسيٌّ صحيح" refTxt="رواه مسلم (٢٥٦٩) عن أبي هريرة رضي الله عنه" w={860} />
        <Card t={t} at={B.abdi1} y={420} quran={false} size={70} label="قال الله تعالى" text="«عبدي، استطعمتُك فلم تُطعِمني»" refTxt="صحيح مسلم (٢٥٦٩)" />
      </Scene>

      <Scene t={t} from={sc.B[0]} to={sc.B[1]} dir={-1}>
        <Stamp t={t} at={sc.B[0] + 6} until={B.wahuwa - 8} n="١" label="الطعام" />
        <Card t={t} at={B.wahuwa} until={B.istatamak - 6} y={420} text="وَهُوَ يُطْعِمُ وَلَا يُطْعَمُ" refTxt="[الأنعام: ١٤]" size={78} w={760} />
        <Chip t={t} at={B.falam2} until={B.atamtahu - 2} x={760} y={830} rot={4} bg={C.greyD} fg={C.paper} size={44}>جائعٌ… فلم تُطعِمه</Chip>
        <Chip t={t} at={B.wajadta1 + 6} until={B.thawab - 4} x={540} y={420} rot={-2} bg={C.gold} size={58}>«لوجدتَ ذلك عندي»</Chip>
        <Chip t={t} at={B.thawab} x={540} y={420} rot={2} bg={C.goldL} size={58}>أي: الثوابُ عند الله</Chip>
      </Scene>

      <Scene t={t} from={sc.C[0]} to={sc.C[1]} dir={1}>
        <Stamp t={t} at={sc.C[0] + 4} until={B.fayaqul2 - 4} n="٢" label="الماء" />
        <Chip t={t} at={B.tasqihi} until={B.saqaytahu - 2} x={720} y={860} rot={4} bg={C.greyD} fg={C.paper} size={44}>عطشانُ… فلم تَسقِه</Chip>
        <Chip t={t} at={B.wajadta3 + 6} x={540} y={420} rot={-2} bg={C.gold} size={58}>«لوجدتَ ذلك عندي»</Chip>
      </Scene>

      <Scene t={t} from={sc.D[0]} to={sc.D[1]} dir={-1}>
        <Stamp t={t} at={B.thalitha} until={B.naqs - 6} n="٣" label="المرض" tag="الأهمّ" />
        <Card t={t} at={B.abdi5} until={B.marid2 - 6} y={530} quran={false} size={70} label="قال الله تعالى" text="«عبدي، مرضتُ فلم تَعُدني»" refTxt="صحيح مسلم (٢٥٦٩)" />
        <Chip t={t} at={B.naqs} until={B.marid2 - 6} x={540} y={300} rot={-2} bg={C.cream} size={48}>والمرضُ نقصٌ… تعالى الله عنه</Chip>
        <Chip t={t} at={B.wajadtani1 + 2} x={540} y={420} rot={-3} bg={C.gold} size={84}>«لوجدتني عنده»</Chip>
      </Scene>

      <Scene t={t} from={sc.E[0]} to={sc.E[1]} dir={1}>
        <Chip t={t} at={B.farq} x={540} y={300} rot={-2} bg={C.b5} fg={C.paper} size={56}>ما الفرق بين الثلاثة؟</Chip>
        <Compare t={t} at={B.ula} x={285} head="الطعام · الماء" quote="«لوجدتَ ذلك عندي»" foot="= الثواب" />
        <Compare t={t} at={B.marad} x={795} head="المرض" quote="«لوجدتني عنده»" foot="معيّةٌ خاصّة" gold />
      </Scene>

      <Scene t={t} from={sc.F[0]} to={sc.F[1]} dir={-1}>
        <Chip t={t} at={B.arsh} until={B.lakin - 4} x={540} y={330} rot={-2} bg={C.cream} size={50}>اللهُ على عرشه، بائنٌ من خلقه</Chip>
        <Chip t={t} at={B.maiyya} x={540} y={330} rot={2} bg={C.gold} size={64}>معيّةٌ خاصّة… عند البلاء</Chip>
        <Chip t={t} at={B.faqat} x={540} y={470} rot={-3} bg={C.goldL} size={58}>فقط إذا صبر</Chip>
      </Scene>

      <Scene t={t} from={sc.G[0]} to={sc.G[1]} dir={1}>
        <Card t={t} at={B.wallah1} until={B.fasabar - 6} y={400} quran={false} size={62} label="كلمةٌ يذكرها أهل العلم" text="«واللهُ عند المنكسرة قلوبُهم لأجله»" refTxt="ليست حديثًا، بل قولٌ يذكره العلماء" w={940} />
        <Chip t={t} at={B.kana} until={B.mana2 - 4} x={540} y={330} rot={-2} bg={C.gold} size={66}>صبر… فكان اللهُ معه</Chip>
        <Chip t={t} at={B.mana2} x={540} y={330} rot={2} bg={C.cream} size={50}>ما معنى: الله معي إذا صبرت؟</Chip>
      </Scene>

      <Scene t={t} from={sc.H[0]} to={sc.H[1]} dir={-1}>
        <Card t={t} at={B.yaqul7} until={B.mumkin - 4} y={420} text="وَمَن يُؤْمِن بِاللَّهِ يَهْدِ قَلْبَهُ" refTxt="[التغابن: ١١]" size={76} w={860} />
        <Chip t={t} at={B.musiba} until={B.sakina - 4} x={540} y={330} rot={-2} bg={C.greyD} fg={C.paper} size={56}>مصيبةٌ كبيرة جدًا</Chip>
        <Chip t={t} at={B.sakina} until={B.inna1 - 6} x={540} y={330} rot={2} bg={C.gold} size={58}>مَن يُنزل السكينة؟</Chip>
        <Chip t={t} at={B.yarbit} until={B.inna1 - 6} x={540} y={460} rot={-2} bg={C.cream} size={52}>مَن يربط على قلبك؟</Chip>
        <Card t={t} at={B.inna1} y={420} text="إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ" refTxt="[البقرة: ١٥٦]" size={74} w={900} />
      </Scene>

      <Scene t={t} from={sc.I[0]} to={sc.I[1]} dir={1}>
        <Chip t={t} at={B.yasbir} until={B.wama - 6} x={540} y={330} rot={-2} bg={C.cream} size={54}>لم يصبر مَن صبر بنفسه</Chip>
        <Card t={t} at={B.wama} y={420} text="وَمَا صَبْرُكَ إِلَّا بِاللَّهِ" refTxt="[النحل: ١٢٧]" size={82} w={800} />
      </Scene>

      <Scene t={t} from={sc.J[0]} to={sc.J[1]} dir={-1}>
        <Chip t={t} at={B.mahd} until={B.inna2 - 6} x={540} y={330} rot={-2} bg={C.gold} size={60}>محضُ عبدٍ لله</Chip>
        <Card t={t} at={B.inna2} until={B.tamlik - 6} y={420} text="إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ" refTxt="[البقرة: ١٥٦]" size={74} w={900} />
        <Chip t={t} at={B.milk} until={B.tamlik - 6} x={540} y={640} rot={2} bg={C.cream} size={54}>«إنّا لله» = إنّا مِلكٌ له</Chip>
        <Chip t={t} at={B.tamlik} x={540} y={380} rot={-2} bg={C.gold} size={62}>أنت لا تملك… أنت مملوك</Chip>
      </Scene>

      <Scene t={t} from={sc.K[0]} to={sc.K[1]} dir={1}>
        <Roundel t={t} at={B.talha} until={B.ariya1 - 4} x={300} y={520} name="أبو طلحة" sub="رضي الله عنه" />
        <Roundel t={t} at={B.sulaym} until={B.ariya1 - 4} x={780} y={520} name="أم سُليم" sub="رضي الله عنها" />
        <Chip t={t} at={B.ariya1} x={540} y={360} rot={-2} bg={C.gold} size={62}>الولدُ عاريّة… وديعةُ الله</Chip>
        <Chip t={t} at={B.wadia} x={540} y={500} rot={2} bg={C.cream} size={48}>واستردّ اللهُ وديعته</Chip>
      </Scene>

      <Scene t={t} from={sc.L[0]} to={sc.L[1]} dir={-1}>
        {['صحّتي', 'ولدي', 'مالي', 'مكانتي'].map((l, i) => (
          <Chip key={l} t={t} at={items[i] + 4} until={B.akhadh + 10} x={i % 2 ? 790 : 300} y={i < 2 ? 870 : 1200} rot={i % 2 ? 3 : -3} bg={C.cream} size={40}>
            {l} <span style={{ background: C.gold, borderRadius: 8, padding: '0 12px 4px', marginRight: 8 }}>عاريّة</span>
          </Chip>
        ))}
        <Chip t={t} at={B.aatak2} until={B.akhadh - 4} x={540} y={330} rot={-2} bg={C.gold} size={58}>أعطاك… لتحمده</Chip>
        <Chip t={t} at={B.akhadh} x={540} y={330} rot={2} bg={C.goldL} size={56}>وأخذه… لتصبر وترضى</Chip>
      </Scene>

      <Scene t={t} from={sc.M[0]} to={sc.M[1]} dir={1}>
        <Card t={t} at={B.innama} until={B.yuqaddir - 6} y={420} text="إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ" refTxt="[الزمر: ١٠]" size={68} w={940} />
        <Chip t={t} at={B.bighayr} until={B.yuqaddir - 6} x={540} y={700} rot={-3} bg={C.gold} size={80}>بغير حساب</Chip>
        <Chip t={t} at={B.yuqaddir} x={540} y={420} rot={2} bg={C.gold} size={64}>يقدّر لعبده الخير</Chip>
      </Scene>

      <ChapterBar t={t} idx={chap} o={(1 - hook) * ramp(t, sc.A[0] + 10, sc.A[0] + 25)} />
      <Captions t={t} />

      <div style={{ position: 'absolute', top: 64, left: 64, fontFamily: 'El Messiri', fontWeight: 700, fontSize: 40, color: C.goldL, opacity: 0.9 }}>منارة روح</div>
      <AbsoluteFill style={{ opacity: 0.05 }}><Img src={staticFile('grain.png')} style={{ width: 1080, height: 1920, objectFit: 'cover' }} /></AbsoluteFill>
      <HookText o={hook} />
      <Audio src={staticFile('voice.wav')} />
    </AbsoluteFill>
  );
};
