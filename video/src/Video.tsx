import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import meta from './meta.json';

const FPS = 60;
const VW = 1440, VH = 740;
const WW = 1740, CH = 894, BAR = 44, WL = 90, WT = 34;
const K = WW / VW;
const INK = '#0b0c0f', GREEN = '#6ec28f', PAPER = '#f4f3ef';
const FONT = '-apple-system, "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif';
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const fr = (s: number) => Math.round(s * FPS);

// narration clip lengths (seconds) from audio3/
const d: Record<string, number> = {n1: 6.644, n2: 8.84, n3: 6.857, n4: 9.875, n5: 3.753, n6: 10.712, n7: 3.838, n8: 5.469, n9: 6.334, n10: 4.415};
const T: Record<string, number> = {};
T.n1 = 0.8;
T.n2 = T.n1 + d.n1 + 0.5;
T.n3 = T.n2 + d.n2 + 0.5;
const E3 = T.n3 + d.n3;
T.n4 = E3 + 5.0;
T.n5 = T.n4 + d.n4 + 0.5;
T.n6 = T.n5 + d.n5 + 0.5;
T.n7 = T.n6 + d.n6 + 0.5;
const E7 = T.n7 + d.n7;
T.n8 = E7 + 0.3 + 3.86 + 0.3;
T.n9 = T.n8 + d.n8 + 1.3;
T.n10 = T.n9 + d.n9 + 0.8;
const END = T.n10 + d.n10 + 3.2;
export const TOTAL_FRAMES = Math.ceil(END * FPS);

// output seconds -> source frame of the capture
const A: [number, number][] = [
  [0, 10], [T.n2 - 2.4, 12], [T.n2, 84], [T.n3, 364], [E3, 570], [E3 + 0.3, 575], [E3 + 4.7, 890], [T.n4, 896],
  [T.n4 + 3.0, 986], [T.n5, 986], [T.n5 + d.n5, 1100],
  [T.n6, 1100], [T.n6 + 1.3, 1140], [T.n6 + d.n6, 1288],
  [T.n7, 1300], [T.n7 + 2.0, 1415], [E7, 1440],
  [E7 + 0.3, 1445], [E7 + 0.3 + 3.86, 1700], [T.n8, 1700], [T.n8 + d.n8, 1864], [END + 5, 1864],
];
const mapSrc = (t: number) => {
  if (t <= A[0][0]) return A[0][1];
  for (let i = 1; i < A.length; i++) {
    if (t <= A[i][0]) {
      const [t0, s0] = A[i - 1], [t1, s1] = A[i];
      return t1 === t0 ? s1 : s0 + ((t - t0) / (t1 - t0)) * (s1 - s0);
    }
  }
  return A[A.length - 1][1];
};
// output time (and local speed) of a source frame, for audio cues
const srcToOut = (s: number): {t: number; speed: number} | null => {
  for (let i = 1; i < A.length; i++) {
    const [t0, s0] = A[i - 1], [t1, s1] = A[i];
    if (s1 > s0 && s >= s0 && s <= s1) return {t: t0 + ((s - s0) / (s1 - s0)) * (t1 - t0), speed: (s1 - s0) / (t1 - t0) / 30};
  }
  return null;
};

type Rect = [number, number, number, number];
type Focus = {a: number; b: number; rect: Rect; zoom?: number; drift?: number; ring?: Rect; label?: string; below?: boolean; right?: boolean; side?: boolean; dim?: boolean};
const FOCI: Focus[] = [
  {a: T.n3 + 3.9, b: E3 + 0.2, rect: [525, 598, 390, 130], label: 'Guessed values are marked', dim: true},
  {a: T.n4 + 1.5, b: T.n5 + 0.1, rect: [184, 125, 1072, 195], zoom: 1.3, drift: 0.07},
  {a: T.n6 + 1.4, b: T.n6 + 3.3, rect: [205, 195, 1030, 82], dim: true},
  {a: T.n6 + 5.3, b: T.n6 + d.n6, rect: [205, 316, 665, 30], label: 'Route part of the traffic', side: true, dim: true},
  {a: T.n7 + 1.6, b: E7 + 0.5, rect: [260, 110, 960, 345], zoom: 1.28, ring: [270, 368, 945, 42], label: 'Your quality bar', right: true},
];
const focusP = (f: Focus, t: number) => ease(clamp01((t - f.a) / 0.5)) * ease(clamp01((f.b - t) / 0.5));

const CAPS: [string, [number, string][]][] = [
  ['n1', [[0, 'Tokenwise shows what your LLM bill buys,'], [3.927, 'and whether a cheaper model could do the same job.']]],
  ['n2', [[0, 'Describe the workload the way you would to a colleague.'], [3.231, 'A support chatbot, 80,000 chats a day, on GPT-6.2 Sol.']]],
  ['n3', [[0, 'Tokenwise reads it and fills in the rest.'], [2.984, 'Anything it had to guess is marked,'], [4.999, 'and you confirm every line.']]],
  ['n4', [[0, 'Here is the answer.'], [1.622, 'About $13,800 a month saved,'], [4.784, '$166,000 a year,'], [7.24, 'on a model that still clears your quality bar.']]],
  ['n5', [[0, 'Every figure shows its working,'], [1.911, 'so nothing is counted twice.']]],
  ['n6', [[0, "Line by line: today's model, the one we would pick, and the quality gap in plain words."], [3.248, 'Prefer less risk?'], [5.771, 'Route part of the traffic, and keep your best model for the rest.']]],
  ['n7', [[0, 'Or see it on one chart.'], [1.701, 'The dashed line is your quality bar.']]],
  ['n8', [[0, 'Share it as a link, with a preview card for chat and social.'], [3.971, 'It works on a phone too.']]],
  ['n9', [[0, 'Prices come from official pages.'], [2.428, 'Quality is a benchmark proxy, so test before you switch.']]],
];

const PILLARS: [number, string, string][] = [
  [0, 'Official prices', "From the providers' own pages, dated on every report."],
  [2.428, 'Quality is a proxy', 'One public benchmark. Test before you switch.'],
];

const Background: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: INK}}>
      <AbsoluteFill style={{background: `radial-gradient(900px 600px at ${30 + Math.sin(f / 170) * 8}% ${20 + Math.cos(f / 210) * 6}%, rgba(110,194,143,0.16), transparent 70%), radial-gradient(800px 600px at ${78 + Math.cos(f / 190) * 7}% ${86 + Math.sin(f / 150) * 5}%, rgba(224,169,74,0.09), transparent 70%)`}} />
    </AbsoluteFill>
  );
};

const LogoMark: React.FC<{size: number; color?: string}> = ({size, color = GREEN}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round">
    <path d="M3 17 a9 9 0 0 1 18 0" /><path d="M12 17 l4.5 -5.5" />
  </svg>
);

const Cursor: React.FC<{src: number}> = ({src}) => {
  const cur = meta.cursor as number[][];
  const i0 = Math.floor(src), i1 = Math.min(1996, i0 + 1), fq = src - i0;
  const c = cur[i0], c1 = cur[i1];
  if (!c || !c1 || src > 1830) return null;
  const x = c[0] + (c1[0] - c[0]) * fq, y = c[1] + (c1[1] - c[1]) * fq, down = c[2];
  return (
    <div style={{position: 'absolute', left: x * K, top: y * K, transform: `scale(${down ? 0.88 : 1})`, transformOrigin: '2px 2px', zIndex: 20, filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.35))'}}>
      <svg width={30} height={36} viewBox="0 0 15 18"><path d="M1 1 L1 14.5 L4.6 11.4 L7.1 17 L9.5 16 L7.1 10.6 L11.8 10.6 Z" fill="#fff" stroke="#111" strokeWidth={1.1} strokeLinejoin="round" /></svg>
    </div>
  );
};

const Ripples: React.FC<{src: number}> = ({src}) => (
  <>
    {(meta.clicks as number[]).map((c) => {
      const k = (src - c) / 14;
      if (k < 0 || k > 1) return null;
      const cur = (meta.cursor as number[][])[c];
      if (!cur) return null;
      return <div key={c} style={{position: 'absolute', left: cur[0] * K - 34 * k - 6, top: cur[1] * K - 34 * k - 6, width: 68 * k + 12, height: 68 * k + 12, borderRadius: 999, border: `3px solid rgba(110,194,143,${0.85 * (1 - k)})`, zIndex: 19}} />;
    })}
  </>
);

const Page: React.FC<{t: number; src: number; srcF: number}> = ({t, src, srcF}) => {
  let s = 1, tx = 0, ty = 0;
  for (const f of FOCI) {
    if (!f.zoom) continue;
    const p = focusP(f, t);
    if (p <= 0) continue;
    const z = f.zoom + (f.drift ?? 0) * clamp01((t - f.a) / (f.b - f.a));
    const cx = (f.rect[0] + f.rect[2] / 2) * K, cy = (f.rect[1] + f.rect[3] / 2) * K;
    s = 1 + (z - 1) * p;
    tx = Math.min(0, Math.max(WW - WW * s, p * (WW / 2 - cx * z)));
    ty = Math.min(0, Math.max(CH - CH * s, p * (CH / 2 - cy * z)));
  }
  const url = src >= 1732 && src <= 1830;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: CH, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})`}}>
      <Img src={staticFile('frames/main/f' + String(src).padStart(5, '0') + '.jpg')} style={{position: 'absolute', left: 0, top: 0, width: WW, height: CH}} />
      {url ? <div style={{position: 'absolute', left: 188 * K, top: 332 * K, width: 785 * K, height: 36 * K, backdropFilter: 'blur(14px)', background: 'rgba(250,250,247,0.55)', borderRadius: 10}} /> : null}
      {FOCI.map((f, i) => {
        const p = focusP(f, t);
        if (p <= 0.001) return null;
        const r = f.ring ?? f.rect;
        const showRing = !f.zoom || !!f.ring;
        const pad = f.zoom ? 6 : 12;
        return (
          <React.Fragment key={i}>
            {f.dim ? <div style={{position: 'absolute', left: f.rect[0] * K - pad, top: f.rect[1] * K - pad, width: f.rect[2] * K + pad * 2, height: f.rect[3] * K + pad * 2, borderRadius: 16, boxShadow: `0 0 0 4000px rgba(10,12,16,${0.42 * p})`, pointerEvents: 'none', zIndex: 10}} /> : null}
            {showRing ? <div style={{position: 'absolute', left: r[0] * K - pad, top: r[1] * K - pad, width: r[2] * K + pad * 2, height: r[3] * K + pad * 2, borderRadius: 16, border: `3px solid rgba(110,194,143,${p})`, boxShadow: `0 0 ${28 * p}px rgba(110,194,143,${0.5 * p})`, zIndex: 11}} /> : null}
            {f.label ? (
              <div style={{position: 'absolute', ...(f.right ? {right: WW - (r[0] + r[2]) * K - pad} : f.side ? {left: (r[0] + r[2]) * K + pad + 18} : {left: r[0] * K - pad}), top: f.side ? r[1] * K - 8 : f.below ? (r[1] + r[3]) * K + pad + 12 : r[1] * K - pad - 56, zIndex: 12, opacity: p, transform: `translateY(${(1 - p) * 8}px)`, fontFamily: FONT, fontSize: 26 / Math.max(1, s * 0.92), fontWeight: 600, color: '#fff', background: 'rgba(11,12,15,0.94)', padding: '9px 18px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.14)', whiteSpace: 'nowrap'}}>{f.label}</div>
            ) : null}
          </React.Fragment>
        );
      })}
      <Ripples src={srcF} />
      <Cursor src={srcF} />
    </div>
  );
};

const Phone: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const a = T.n8 + 3.9, b = T.n9 - 0.1;
  const pin = spring({frame: Math.round((t - a) * FPS), fps, config: {damping: 18, mass: 0.9}});
  const pout = ease(clamp01((t - (b - 0.4)) / 0.4));
  if (t < a - 0.05 || t > b) return null;
  const idx = Math.max(0, Math.min(185, Math.round(15 + (t - a) * 30 * 1.3)));
  const H = 790, W = Math.round(H * 1124 / 2436);
  return (
    <div style={{position: 'absolute', right: 150, top: 130, transform: `translateX(${(1 - pin) * 520 + pout * 520}px) rotate(${(1 - pin) * 4}deg)`, opacity: 1 - pout}}>
      <div style={{width: W + 28, height: H + 28, borderRadius: 64, background: '#15161a', padding: 14, boxShadow: '0 70px 140px rgba(0,0,0,0.7), 0 0 0 2px rgba(255,255,255,0.14), 0 0 120px rgba(110,194,143,0.22)'}}>
        <div style={{width: W, height: H, borderRadius: 50, overflow: 'hidden', background: PAPER}}>
          <Img src={staticFile('frames/mobile/f' + String(idx).padStart(5, '0') + '.jpg')} style={{width: W, height: H, objectFit: 'cover'}} />
        </div>
      </div>
    </div>
  );
};

const Pillars: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const out = ease(clamp01((t - (T.n9 + d.n9 - 0.1)) / 0.5));
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      {PILLARS.map(([at, title, sub], i) => {
        const p = spring({frame: Math.round((t - (T.n9 + at)) * FPS), fps, config: {damping: 20, mass: 0.8}});
        if (t < T.n9 + at - 0.05) return null;
        const col = i % 2, row = Math.floor(i / 2);
        return (
          <div key={i} style={{position: 'absolute', left: 408 + col * 564, top: 435 + row * 234, width: 540, height: 210, borderRadius: 28, background: 'rgba(16,17,22,0.9)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', padding: '34px 42px', fontFamily: FONT, color: '#fff', opacity: p, transform: `translateY(${(1 - p) * 28}px) scale(${0.96 + 0.04 * p})`}}>
            <div style={{width: 10, height: 10, borderRadius: 99, background: GREEN, marginBottom: 20}} />
            <div style={{fontSize: 44, fontWeight: 650, letterSpacing: -0.8}}>{title}</div>
            <div style={{fontSize: 26, color: 'rgba(255,255,255,0.68)', marginTop: 10, lineHeight: 1.3}}>{sub}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Captions: React.FC<{t: number}> = ({t}) => {
  let text = '', age = 0;
  for (const [k, chunks] of CAPS) {
    const st = T[k], en = st + d[k] + 0.25;
    if (t >= st && t <= en) {
      for (const [at, tx] of chunks) if (t - st >= at) { text = tx; age = t - st - at; }
    }
  }
  if (!text) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, display: 'flex', justifyContent: 'center', opacity: clamp01(age / 0.18)}}>
      <div style={{fontFamily: FONT, fontSize: 34, fontWeight: 560, color: '#fff', background: 'rgba(11,12,15,0.82)', padding: '12px 30px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.12)', maxWidth: 1500, textAlign: 'center'}}>{text}</div>
    </div>
  );
};

const Intro: React.FC<{t: number}> = ({t}) => {
  const p = ease(clamp01(t / 0.7)), o = 1 - ease(clamp01((t - 0.85) / 0.5));
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: o * p, transform: `translateY(${(1 - p) * 20 - (1 - o) * 30}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 28, fontFamily: FONT, color: '#fff'}}>
        <LogoMark size={110} />
        <div style={{fontSize: 130, fontWeight: 650, letterSpacing: -4}}>Tokenwise</div>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const a = T.n10 - 0.4;
  if (t < a) return null;
  const p = ease(clamp01((t - a) / 0.8));
  const b = spring({frame: Math.round((t - (T.n10 + 2.9)) * FPS), fps, config: {damping: 16, mass: 0.8}});
  return (
    <AbsoluteFill style={{opacity: p, alignItems: 'center', justifyContent: 'center', fontFamily: FONT, color: '#fff'}}>
      <AbsoluteFill style={{background: INK, opacity: 0.94}} />
      <div style={{position: 'relative', textAlign: 'center', transform: `translateY(${(1 - p) * 24}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginBottom: 40}}>
          <LogoMark size={64} /><div style={{fontSize: 56, fontWeight: 650, letterSpacing: -1.5}}>Tokenwise</div>
        </div>
        <div style={{fontSize: 108, fontWeight: 650, letterSpacing: -3.5, lineHeight: 1.04}}>See your savings<br />in two minutes.</div>
        <div style={{fontSize: 40, color: 'rgba(255,255,255,0.7)', marginTop: 30}}>Free. No sign-up.</div>
        <div style={{display: 'inline-block', marginTop: 52, fontSize: 36, fontWeight: 600, color: INK, background: GREEN, padding: '20px 44px', borderRadius: 999, opacity: clamp01(b), transform: `scale(${0.92 + 0.08 * clamp01(b)})`, boxShadow: '0 0 60px rgba(110,194,143,0.35)'}}>Estimate your own, free</div>
      </div>
    </AbsoluteFill>
  );
};

const voiceIntervals = Object.keys(d).map((k) => [T[k], T[k] + d[k]] as [number, number]);
const musicVol = (f: number) => {
  const t = f / FPS;
  let dist = 99;
  for (const [a, b] of voiceIntervals) dist = Math.min(dist, t < a ? a - t : t > b ? t - b : 0);
  const duck = interpolate(dist, [0, 0.4], [0.11, 0.2], {extrapolateRight: 'clamp'});
  const fin = clamp01(t / 2), fout = clamp01((END - t) / 3.5);
  return duck * fin * fout * (t > T.n10 + d.n10 ? 1.25 : 1);
};

const Cue: React.FC<{at: number; file: string; vol: number; dur?: number}> = ({at, file, vol, dur = 3.2}) => (
  <Sequence from={fr(at)} durationInFrames={fr(dur)} layout="none"><Audio src={staticFile('sfx/' + file + '.wav')} volume={vol} /></Sequence>
);

const AudioLayer: React.FC = () => {
  const clicks: number[] = [];
  for (const c of meta.clicks as number[]) {
    const o = srcToOut(c);
    if (o && o.speed > 0.4 && o.speed < 1.6) clicks.push(o.t);
  }
  const pops = FOCI.map((f) => f.a).concat(PILLARS.map(([a]) => T.n9 + a));
  return (
    <>
      <Audio src={staticFile('sfx/music_pulse.wav')} volume={musicVol} />
      {Object.keys(d).map((k) => (
        <Sequence key={k} from={fr(T[k])} durationInFrames={fr(d[k] + 0.3)} layout="none"><Audio src={staticFile('audio3/' + k + '.wav')} volume={1} /></Sequence>
      ))}
      {clicks.map((c, i) => <Cue key={'c' + i} at={c - 0.02} file="ui_click" vol={0.5} dur={0.6} />)}
      <Cue at={0.15} file="ui_logo" vol={0.5} />
      <Cue at={1.15} file="ui_whoosh" vol={0.35} dur={1.2} />
      <Cue at={E3 + 0.2} file="ui_whoosh" vol={0.4} dur={1.2} />
      <Cue at={E7 + 0.2} file="ui_whoosh" vol={0.4} dur={1.2} />
      <Cue at={T.n4 + 0.05} file="num_swell" vol={0.5} />
      {pops.map((p, i) => <Cue key={'p' + i} at={p} file="ui_pop" vol={0.3} dur={0.9} />)}
      <Cue at={T.n8 + 3.9} file="ui_whoosh" vol={0.35} dur={1.2} />
      <Cue at={T.n10 - 0.3} file="ui_logo" vol={0.55} />
    </>
  );
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / FPS;
  const srcF = Math.max(0, Math.min(1996, mapSrc(t)));
  const src = Math.round(srcF);
  const wp = spring({frame: frame - fr(1.2), fps, config: {damping: 200, mass: 1}});
  const wout = ease(clamp01((t - (T.n10 - 0.5)) / 0.7));
  const blur = ease(clamp01((t - (T.n9 - 0.3)) / 0.6)) * (1 - ease(clamp01((t - (T.n9 + d.n9 - 0.2)) / 0.5)));
  return (
    <AbsoluteFill style={{background: INK}}>
     <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: 'scale(1.3333333333)'}}>
      <Background />
      <Intro t={t} />
      <div style={{position: 'absolute', left: WL, top: WT, width: WW, height: CH + BAR, opacity: wp * (1 - wout), transform: `translateY(${(1 - wp) * 70}px) scale(${0.9 + 0.1 * wp})`, filter: blur > 0.01 ? `blur(${blur * 20}px) brightness(${1 - 0.5 * blur})` : undefined}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 18, overflow: 'hidden', background: PAPER, boxShadow: '0 50px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.1)'}}>
          <div style={{height: BAR, background: '#e9e8e3', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9, borderBottom: '1px solid rgba(0,0,0,0.08)'}}>
            {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 13, height: 13, borderRadius: 99, background: c}} />)}
            <div style={{margin: '0 auto', width: 520, height: 26, borderRadius: 8, background: 'rgba(0,0,0,0.06)'}} />
            <div style={{width: 57}} />
          </div>
          <div style={{position: 'absolute', left: 0, top: BAR, width: WW, height: CH, overflow: 'hidden'}}>
            <Page t={t} src={src} srcF={srcF} />
          </div>
        </div>
      </div>
      <Phone t={t} />
      <Pillars t={t} />
      <Captions t={t} />
      <EndCard t={t} />
     </div>
      <AudioLayer />
    </AbsoluteFill>
  );
};
