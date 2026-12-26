import { decomposeSV, type StateValue } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  Footprints,
  Heart,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { translate } from '#/routes/machines/-i18n/machine-character.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { CharacterService } from './-service';

/**
 * Props accepted by {@linkcode CharacterPage}.
 */
type Props = { service: CharacterService };

/**
 * Pose names derived from the character machine state.
 */
type Pose = 'defeated' | 'attacking' | 'airborne' | 'moving' | 'idle';

/**
 * Resolves the deepest dotted state path of a state value.
 *
 * Compound states produce an object value such as `{ alive: 'moving' }`, so
 * `String(value)` would yield `[object Object]`. `decomposeSV` expands it into
 * every active path (`alive`, `alive.moving`); the deepest one names the leaf.
 *
 * @param value - Current machine state value.
 *
 * @returns A dotted path such as `alive.moving` or `dead`.
 */
const statePathOf = (value: StateValue) => {
  const paths = decomposeSV(value);
  return paths.reduce(
    (deepest, path) => (path.length > deepest.length ? path : deepest),
    '',
  );
};

/**
 * Maps a machine state value to the sprite pose label.
 *
 * @param value - Current machine state value.
 *
 * @returns The pose name: `defeated`, `attacking`, `airborne`, `moving` or
 * `idle`.
 */
const poseOf = (value: StateValue): Pose => {
  const state = statePathOf(value);
  return state === 'dead'
    ? 'defeated'
    : state === 'alive.attacking'
      ? 'attacking'
      : state === 'alive.jumping'
        ? 'airborne'
        : state === 'alive.moving'
          ? 'moving'
          : 'idle';
};

/**
 * Manga onomatopoeia stamp shown inside the action panel for each pose.
 */
const MANGA_SFX: Record<Pose, { jp: string; sub: string; bg: string }> = {
  idle: { jp: 'ドン!!', sub: 'WOOOOH!!', bg: '#ffffff' },
  moving: { jp: 'ダッ!!', sub: 'DASH!!', bg: '#ffffff' },
  airborne: { jp: 'ヒュッ!!', sub: 'LEAP!!', bg: '#fef08a' },
  attacking: { jp: 'バキッ!!', sub: 'GOMU GOMU!!', bg: '#dc2626' },
  defeated: { jp: 'ガーン...', sub: 'K.O...', bg: '#e2e8f0' },
};

/**
 * 2D One Piece manga chara-design illustration of Monkey D. Luffy inspired by
 * Chapter 1 (Romance Dawn) and classic Shonen Jump manga panels:
 * big round Oda-style eyes with pinpoint pupils, huge joyful grin with upper
 * teeth and tongue, crescent stitched scar under his left eye, wide tilted
 * Straw Hat with radiating weave lines, buttoned sleeveless crimson vest with
 * three gold buttons, periwinkle-blue shorts with fluffy white fur cuffs, and
 * sharp black-ink manga panel framing with jagged action speech bursts.
 */
const LuffyMangaScene: FC<{ pose: Pose; hp: number }> = ({ pose, hp }) => {
  const prevHpRef = useRef(hp);
  const [hitState, setHitState] = useState<{
    active: boolean;
    count: number;
    damage: number;
  }>({ active: false, count: 0, damage: 0 });

  useEffect(() => {
    const delta = prevHpRef.current - hp;
    prevHpRef.current = hp;
    if (delta > 0) {
      setHitState(prev => ({ active: true, count: prev.count + 1, damage: delta }));
      const timer = window.setTimeout(() => {
        setHitState(prev => ({ ...prev, active: false }));
      }, 560);
      return () => window.clearTimeout(timer);
    }
  }, [hp]);

  const isDead = pose === 'defeated';
  const isAttacking = pose === 'attacking';
  const isJumping = pose === 'airborne';
  const isMoving = pose === 'moving';
  const isHit = hitState.active && !isDead;
  const sfx = isHit
    ? { jp: 'ドゴッ!!', sub: `-${hitState.damage} HP!!`, bg: '#dc2626' }
    : MANGA_SFX[pose];

  return (
    <svg
      key={hitState.count > 0 && isHit ? `hit-${hitState.count}` : 'scene'}
      viewBox='0 0 540 360'
      role='img'
      aria-label={`Monkey D. Luffy — ${isHit ? 'hit' : pose}`}
      className={`h-full w-full max-w-[540px] select-none ${
        hitState.active ? 'motion-safe:animate-panel-shake' : ''
      }`}
    >
      <defs>
        <pattern
          id='manga-halftone'
          width='5.5'
          height='5.5'
          patternUnits='userSpaceOnUse'
        >
          <circle cx='2.75' cy='2.75' r='0.95' fill='#0a0a0a' fillOpacity='0.09' />
        </pattern>
        <linearGradient id='grand-line-sky' x1='0' y1='0' x2='0' y2='1'>
          <stop
            offset='0%'
            stopColor={isDead ? '#cbd5e1' : isAttacking ? '#fde68a' : '#7dd3fc'}
          />
          <stop
            offset='62%'
            stopColor={isDead ? '#e2e8f0' : isAttacking ? '#fef9c3' : '#e0f2fe'}
          />
          <stop offset='100%' stopColor='#ffffff' />
        </linearGradient>
        <linearGradient id='grand-line-sea' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor={isDead ? '#64748b' : '#38bdf8'} />
          <stop offset='45%' stopColor={isDead ? '#475569' : '#0284c7'} />
          <stop offset='100%' stopColor={isDead ? '#334155' : '#0369a1'} />
        </linearGradient>
        <linearGradient id='straw-hat-grad' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='#fef08a' />
          <stop offset='55%' stopColor='#f6d365' />
          <stop offset='100%' stopColor='#d99b38' />
        </linearGradient>
        <linearGradient id='luffy-skin' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#ffe3c8' />
          <stop offset='65%' stopColor='#f6c79c' />
          <stop offset='100%' stopColor='#dfa273' />
        </linearGradient>
        <linearGradient id='luffy-vest' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#dc2626' />
          <stop offset='58%' stopColor='#b91c1c' />
          <stop offset='100%' stopColor='#7f1d1d' />
        </linearGradient>
        <linearGradient id='luffy-shorts' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#a5b4fc' />
          <stop offset='55%' stopColor='#818cf8' />
          <stop offset='100%' stopColor='#6366f1' />
        </linearGradient>
        <linearGradient id='haki-fist' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#52525b' />
          <stop offset='35%' stopColor='#18181b' />
          <stop offset='75%' stopColor='#451a2b' />
          <stop offset='100%' stopColor='#09090b' />
        </linearGradient>
      </defs>

      {/* Pure White Manga Gutter + Razor-Sharp Black Ink Koma Border */}
      <rect x='0' y='0' width='540' height='360' fill='#ffffff' />
      <rect
        x='6'
        y='6'
        width='528'
        height='348'
        fill='url(#grand-line-sky)'
        stroke='#0a0a0a'
        strokeWidth='4'
      />
      <rect x='8' y='8' width='524' height='344' fill='url(#manga-halftone)' />

      {/* Romance Dawn Billowing Cumulus Clouds & Flying Seagulls */}
      <g
        fill='#ffffff'
        stroke='#0a0a0a'
        strokeWidth='1.8'
        opacity={isDead ? 0.55 : 0.96}
      >
        <path d='M10 176 C10 152, 34 142, 50 150 C62 126, 98 126, 110 146 C128 140, 150 154, 146 172 C158 176, 156 196, 138 196 L10 196 Z' />
        <path d='M388 160 C386 138, 408 130, 424 140 C436 116, 474 118, 484 140 C502 138, 524 152, 518 170 L392 170 Z' />
      </g>
      {/* Distant seagulls (Chapter 1 color spread detail) */}
      <g fill='none' stroke='#0a0a0a' strokeWidth='2.2' strokeLinecap='round'>
        <path d='M122 36 Q132 24 142 34 Q152 24 162 36' />
        <path d='M184 46 Q192 38 200 44 Q208 36 216 46' />
        <path d='M356 42 Q366 32 376 40 Q386 32 396 42' />
      </g>
      {/* Golden sparkles */}
      {!isDead ? (
        <g fill='#fef08a' stroke='#0a0a0a' strokeWidth='1.2'>
          <path d='M330 56 L334 70 L348 74 L334 78 L330 92 L326 78 L312 74 L326 70 Z' />
          <path d='M84 112 L86 120 L94 122 L86 124 L84 132 L82 124 L74 122 L82 120 Z' />
        </g>
      ) : null}

      {/* East Blue Ocean Waves */}
      <rect
        x='8'
        y='242'
        width='524'
        height='58'
        fill='url(#grand-line-sea)'
        stroke='#0a0a0a'
        strokeWidth='2.5'
      />
      <g
        fill='none'
        stroke='#ffffff'
        strokeWidth='2.2'
        strokeLinecap='round'
        opacity='0.82'
      >
        <path d='M20 258 Q46 250 72 258 T124 258 M346 256 Q374 248 402 256 T458 256' />
        <path d='M48 278 Q78 270 108 278 T168 278 M312 276 Q344 268 376 276 T440 276' />
      </g>

      {/* Wooden Pirate Ship Deck Foreground */}
      <g stroke='#0a0a0a' strokeWidth='2.5'>
        <rect x='8' y='284' width='524' height='68' fill='#d9a25f' />
        <line x1='8' y1='306' x2='532' y2='306' strokeWidth='1.6' />
        <line x1='8' y1='328' x2='532' y2='328' strokeWidth='1.6' />
        <line x1='120' y1='284' x2='96' y2='352' strokeWidth='1.4' opacity='0.55' />
        <line x1='240' y1='284' x2='232' y2='352' strokeWidth='1.4' opacity='0.55' />
        <line x1='360' y1='284' x2='374' y2='352' strokeWidth='1.4' opacity='0.55' />
        <line x1='460' y1='284' x2='484' y2='352' strokeWidth='1.4' opacity='0.55' />
      </g>

      {/* Dynamic Black-Ink Manga Speed Lines */}
      {isMoving ? (
        <g
          stroke='#0a0a0a'
          strokeWidth='2.6'
          strokeDasharray='30 14'
          className='motion-safe:animate-manga-speed'
          opacity='0.72'
        >
          <line x1='12' y1='78' x2='174' y2='78' />
          <line x1='10' y1='134' x2='156' y2='134' />
          <line x1='16' y1='194' x2='170' y2='194' />
          <line x1='362' y1='96' x2='528' y2='96' />
          <line x1='380' y1='168' x2='530' y2='168' />
        </g>
      ) : null}

      {isJumping ? (
        <g
          stroke='#0a0a0a'
          strokeWidth='2.2'
          strokeDasharray='22 14'
          className='motion-safe:animate-manga-speed'
          opacity='0.62'
        >
          <line x1='132' y1='18' x2='132' y2='246' />
          <line x1='164' y1='42' x2='164' y2='260' />
          <line x1='352' y1='26' x2='352' y2='252' />
          <line x1='384' y1='52' x2='384' y2='264' />
        </g>
      ) : null}

      {isAttacking ? (
        <g stroke='#0a0a0a' strokeWidth='2.4' opacity='0.62'>
          <line x1='8' y1='10' x2='184' y2='146' />
          <line x1='8' y1='64' x2='158' y2='156' />
          <line x1='8' y1='138' x2='142' y2='168' />
          <line x1='8' y1='224' x2='154' y2='188' />
          <line x1='532' y1='10' x2='392' y2='134' />
          <line x1='532' y1='86' x2='408' y2='152' />
          <line x1='532' y1='252' x2='396' y2='194' />
        </g>
      ) : null}

      {isDead ? (
        <g stroke='#334155' strokeWidth='2' opacity='0.55'>
          <line x1='148' y1='22' x2='148' y2='128' />
          <line x1='162' y1='16' x2='162' y2='144' />
          <line x1='176' y1='28' x2='176' y2='120' />
          <line x1='344' y1='20' x2='344' y2='130' />
          <line x1='360' y1='30' x2='360' y2='140' />
        </g>
      ) : null}

      {/* Contact shadow on wooden deck (syncs with jump arc) */}
      <ellipse
        cx={isAttacking ? 190 : isMoving ? 270 : 254}
        cy='324'
        rx={isDead ? 102 : 56}
        ry={12}
        fill='#0a0a0a'
        style={{
          transformOrigin: `${isAttacking ? 190 : isMoving ? 270 : 254}px 324px`,
        }}
        className={`transition-all duration-300 ${
          isJumping ? 'motion-safe:animate-luffy-shadow-jump' : 'opacity-32'
        }`}
      />

      {/* Takeoff air-ring shockwave on deck when jumping */}
      {isJumping ? (
        <g
          fill='none'
          stroke='#0a0a0a'
          strokeWidth='2'
          opacity='0.45'
          className='motion-safe:animate-radar-ping'
          style={{ transformOrigin: '254px 324px' }}
        >
          <ellipse cx='254' cy='324' rx='44' ry='10' />
        </g>
      ) : null}

      {/* Alternating sprint dust clouds behind sandals when moving */}
      {isMoving ? (
        <g fill='#ffffff' stroke='#0a0a0a' strokeWidth='2.2'>
          <g className='motion-safe:animate-smoke-puff'>
            <path d='M138 318 C134 302, 152 296, 162 304 C170 296, 186 304, 182 318 Z' />
            <circle cx='126' cy='320' r='7.5' />
          </g>
          <g
            className='motion-safe:animate-smoke-puff'
            style={{ animationDelay: '0.45s' }}
          >
            <path d='M168 322 C166 310, 180 306, 188 312 C194 306, 206 312, 202 322 Z' />
          </g>
        </g>
      ) : null}

      {/* ================================================================= */}
      {/* MONKEY D. LUFFY — CHAPTER 1 (ROMANCE DAWN) CHARA DESIGN           */}
      {/* ================================================================= */}
      {isDead ? (
        /* DRAMATIC ONE PIECE DEFEAT / K.O. PANEL ON THE DECK */
        <g>
          {/* Impact scuff cracks on the wooden deck beneath Luffy */}
          <g stroke='#0a0a0a' strokeWidth='1.8' strokeLinecap='round' opacity='0.45'>
            <path d='M134 316 L110 310 M144 328 L118 336 M324 318 L352 314 M314 330 L338 338' />
          </g>

          {/* Luffy collapsed in dramatic 3/4 manga perspective */}
          <g transform='translate(106, 206)'>
            {/* Back sprawled arm resting limply behind head */}
            <path
              d='M88 64 L54 44 L22 52'
              fill='none'
              stroke='#0a0a0a'
              strokeWidth='14'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            <path
              d='M88 64 L54 44 L22 52'
              fill='none'
              stroke='url(#luffy-skin)'
              strokeWidth='9'
              strokeLinecap='round'
              strokeLinejoin='round'
            />

            {/* Back bent leg + slipped-off straw sandal */}
            <path
              d='M188 74 L228 54 L264 78'
              fill='none'
              stroke='#0a0a0a'
              strokeWidth='14'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            <path
              d='M188 74 L228 54 L264 78'
              fill='none'
              stroke='url(#luffy-skin)'
              strokeWidth='9'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            {/* Front outstretched leg */}
            <path
              d='M196 86 L246 86 L282 96'
              fill='none'
              stroke='#0a0a0a'
              strokeWidth='14.5'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            <path
              d='M196 86 L246 86 L282 96'
              fill='none'
              stroke='url(#luffy-skin)'
              strokeWidth='9.5'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            {/* Sandals (one still on, one tumbled beside) */}
            <g stroke='#0a0a0a' strokeWidth='2.2'>
              <path d='M280 84 L294 108 L286 112 L272 88 Z' fill='#d4a359' />
              <path d='M262 66 L278 86 L272 91 L256 71 Z' fill='#d4a359' />
            </g>

            {/* Periwinkle-blue shorts with creases & fluffy white cuffs */}
            <path
              d='M148 56 L204 54 L216 96 L154 100 Z'
              fill='url(#luffy-shorts)'
              stroke='#0a0a0a'
              strokeWidth='2.8'
              strokeLinejoin='round'
            />
            <path
              d='M168 68 L194 74 M164 84 L196 86'
              stroke='#312e81'
              strokeWidth='1.6'
              strokeLinecap='round'
            />
            <path
              d='M201 52 Q210 56 206 66 Q214 74 209 84 Q216 92 210 98 L220 96 Q225 84 218 74 Q223 62 212 52 Z'
              fill='#ffffff'
              stroke='#0a0a0a'
              strokeWidth='2.2'
            />

            {/* Slumped torso + rumpled crimson vest with 3 gold buttons & scuff marks */}
            <path
              d='M92 52 L154 54 L158 98 L88 94 Z'
              fill='url(#luffy-vest)'
              stroke='#0a0a0a'
              strokeWidth='2.8'
              strokeLinejoin='round'
            />
            {/* Exposed V-neck chest + collarbones */}
            <path
              d='M90 54 L118 68 L90 88 Z'
              fill='url(#luffy-skin)'
              stroke='#0a0a0a'
              strokeWidth='2.2'
              strokeLinejoin='round'
            />
            {/* Gold vest buttons */}
            <circle
              cx='124'
              cy='73'
              r='3.2'
              fill='#facc15'
              stroke='#0a0a0a'
              strokeWidth='1.4'
            />
            <circle
              cx='138'
              cy='74'
              r='3.2'
              fill='#facc15'
              stroke='#0a0a0a'
              strokeWidth='1.4'
            />
            <circle
              cx='150'
              cy='75'
              r='3.2'
              fill='#facc15'
              stroke='#0a0a0a'
              strokeWidth='1.4'
            />
            {/* Battle scuff hatching on vest */}
            <path
              d='M110 86 L124 82 M116 91 L128 87 M136 60 L146 64'
              stroke='#450a0a'
              strokeWidth='1.6'
              strokeLinecap='round'
            />

            {/* Foreground arm draped weakly across the deck */}
            <path
              d='M104 88 L128 108 L168 112'
              fill='none'
              stroke='#0a0a0a'
              strokeWidth='14'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            <path
              d='M104 88 L128 108 L168 112'
              fill='none'
              stroke='url(#luffy-skin)'
              strokeWidth='9'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            {/* Open limp hand */}
            <circle
              cx='172'
              cy='112'
              r='7.5'
              fill='url(#luffy-skin)'
              stroke='#0a0a0a'
              strokeWidth='2.2'
            />

            {/* Sculpted Head tilted back on the deck */}
            <g transform='translate(28, 38) rotate(-18 36 36)'>
              {/* Ear */}
              <path
                d='M12 36 C7 36, 7 49, 14 49'
                fill='url(#luffy-skin)'
                stroke='#0a0a0a'
                strokeWidth='2.2'
              />
              {/* Anime jawline */}
              <path
                d='M14 28 C14 10, 64 10, 64 28 L62 46 C60 58, 48 66, 39 67 C30 66, 18 58, 16 46 Z'
                fill='url(#luffy-skin)'
                stroke='#0a0a0a'
                strokeWidth='2.6'
              />
              {/* Tousled messy spiky black hair */}
              <path
                d='M10 38 C4 20, 14 6, 30 6 C40 0, 56 4, 62 14 C70 20, 70 32, 64 42 L60 28 L52 36 L48 22 L40 32 L34 19 L26 32 L20 24 Z'
                fill='#0a0a0a'
              />
              {/* Dramatic dark brow shadow */}
              <path
                d='M18 30 L60 30 L58 38 L20 38 Z'
                fill='#0a0a0a'
                opacity='0.14'
              />
              {/* Classic One Piece Blank White-Out KO Eyes */}
              <ellipse
                cx='30'
                cy='39'
                rx='6.5'
                ry='5.5'
                fill='#ffffff'
                stroke='#0a0a0a'
                strokeWidth='2.2'
              />
              <ellipse
                cx='50'
                cy='39'
                rx='6.5'
                ry='5.5'
                fill='#ffffff'
                stroke='#0a0a0a'
                strokeWidth='2.2'
              />
              {/* Bruise cross-hatching on cheek + stitched scar */}
              <path
                d='M20 46 L27 49 M22 50 L28 47'
                stroke='#991b1b'
                strokeWidth='1.3'
                opacity='0.75'
              />
              <path
                d='M46 47 Q52 49 58 47 M50 45 L50 50 M54 45 L54 50'
                stroke='#0a0a0a'
                strokeWidth='1.4'
                fill='none'
              />
              {/* Exhausted slack open mouth */}
              <path
                d='M32 54 Q39 51 47 54 Q45 62 39 62 Q33 62 32 54 Z'
                fill='#7f1d1d'
                stroke='#0a0a0a'
                strokeWidth='2'
              />
            </g>

            {/* Rising KO Exhaustion / Soul Steam Wisp */}
            <g
              fill='none'
              stroke='#ffffff'
              strokeWidth='2.8'
              strokeLinecap='round'
              className='motion-safe:animate-steam-rise'
            >
              <path d='M70 50 Q62 34 72 18 Q80 6 70 -6' />
              <path
                d='M70 50 Q62 34 72 18 Q80 6 70 -6'
                stroke='#0a0a0a'
                strokeWidth='1.2'
              />
            </g>
          </g>

          {/* Iconic Straw Hat lying fallen in the foreground with trailing chin string */}
          <g transform='translate(384, 294) rotate(8)'>
            <ellipse cx='46' cy='34' rx='50' ry='11' fill='#0a0a0a' opacity='0.3' />
            <path
              d='M4 22 Q-26 30 -54 18'
              fill='none'
              stroke='#0a0a0a'
              strokeWidth='1.8'
              strokeDasharray='4 2'
            />
            <ellipse
              cx='46'
              cy='24'
              rx='48'
              ry='13'
              fill='url(#straw-hat-grad)'
              stroke='#0a0a0a'
              strokeWidth='2.8'
            />
            <path
              d='M16 23 C18 -6, 74 -6, 76 23 Z'
              fill='url(#straw-hat-grad)'
              stroke='#0a0a0a'
              strokeWidth='2.8'
            />
            <path
              d='M17 15 Q46 22 75 15 L76 23 Q46 30 16 23 Z'
              fill='#dc2626'
              stroke='#0a0a0a'
              strokeWidth='2.2'
            />
            <path
              d='M32 6 L30 16 M46 3 L46 17 M60 6 L62 16'
              stroke='#854d0e'
              strokeWidth='1.4'
              opacity='0.65'
            />
          </g>
        </g>
      ) : (
        /* ALIVE LUFFY — ROMANCE DAWN (CH. 1) PROPORTIONS & OUTFIT */
        <g
          transform={
            isAttacking
              ? 'translate(124, 54)'
              : isMoving
                ? 'translate(202, 54)'
                : 'translate(190, 52)'
          }
        >
          <g
            className={
              isHit
                ? 'motion-safe:animate-luffy-hit'
                : isAttacking
                  ? 'motion-safe:animate-luffy-punch'
                  : isJumping
                    ? 'motion-safe:animate-luffy-jump'
                    : isMoving
                      ? 'motion-safe:animate-luffy-run'
                      : 'motion-safe:animate-luffy-idle'
            }
          >
            {/* Straw hat flying back on chin string when HIT */}
            {isHit ? (
              <g transform='translate(-22, 74) rotate(-28)'>
                <path
                  d='M42 24 Q60 44 74 52'
                  fill='none'
                  stroke='#0a0a0a'
                  strokeWidth='1.8'
                  strokeDasharray='3 2'
                />
                <ellipse
                  cx='36'
                  cy='18'
                  rx='38'
                  ry='10'
                  fill='url(#straw-hat-grad)'
                  stroke='#0a0a0a'
                  strokeWidth='2.6'
                />
                <path
                  d='M12 17 C14 -4, 58 -4, 60 17 Z'
                  fill='url(#straw-hat-grad)'
                  stroke='#0a0a0a'
                  strokeWidth='2.6'
                />
                <path
                  d='M13 11 Q36 16 59 11 L60 17 Q36 22 12 17 Z'
                  fill='#dc2626'
                  stroke='#0a0a0a'
                  strokeWidth='2'
                />
              </g>
            ) : null}

            {/* Left Bare Athletic Arm (pivots from shoulder during sprint) */}
            <g
              style={{ transformOrigin: '42px 108px' }}
              className={isMoving ? 'motion-safe:animate-luffy-arm-a' : ''}
            >
              <path
                d={
                  isHit
                    ? 'M42 108 L10 86 L-4 72'
                    : isAttacking
                      ? 'M42 108 L14 134 L4 156'
                      : isMoving
                        ? 'M42 108 L22 138 L42 152'
                        : isJumping
                          ? 'M42 106 L8 66 L-12 36'
                          : 'M42 106 L10 74 L-12 44'
                }
                fill='none'
                stroke='#0a0a0a'
                strokeWidth='14.5'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
              <path
                d={
                  isHit
                    ? 'M42 108 L10 86 L-4 72'
                    : isAttacking
                      ? 'M42 108 L14 134 L4 156'
                      : isMoving
                        ? 'M42 108 L22 138 L42 152'
                        : isJumping
                          ? 'M42 106 L8 66 L-12 36'
                          : 'M42 106 L10 74 L-12 44'
                }
                fill='none'
                stroke='url(#luffy-skin)'
                strokeWidth='9.5'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
              {!isAttacking && !isMoving && !isHit ? (
                <circle
                  cx='-14'
                  cy='40'
                  r='8.5'
                  fill='url(#luffy-skin)'
                  stroke='#0a0a0a'
                  strokeWidth='2.4'
                />
              ) : null}
            </g>

            {/* Right Bare Athletic Arm (pivots opposite phase during sprint, or GOMU GOMU NO PISTOL on attack!) */}
            {isAttacking ? (
              <g>
                <path
                  d='M84 112 L286 112'
                  stroke='#0a0a0a'
                  strokeWidth='19'
                  strokeLinecap='round'
                />
                <path
                  d='M84 112 L286 112'
                  stroke='url(#luffy-skin)'
                  strokeWidth='12.5'
                  strokeLinecap='round'
                />
                <path
                  d='M116 100 L256 100 M132 124 L264 124'
                  stroke='#0a0a0a'
                  strokeWidth='1.8'
                  strokeDasharray='16 9'
                  opacity='0.65'
                />
                <g transform='translate(278, 86)'>
                  <rect
                    x='0'
                    y='6'
                    width='44'
                    height='40'
                    rx='11'
                    fill='url(#haki-fist)'
                    stroke='#0a0a0a'
                    strokeWidth='3.2'
                  />
                  <path
                    d='M14 8 L14 44 M26 8 L26 44 M8 14 L36 14'
                    stroke='#a1a1aa'
                    strokeWidth='2'
                    strokeLinecap='round'
                    opacity='0.55'
                  />
                </g>
                <g
                  transform='translate(326, 110)'
                  className='motion-safe:animate-manga-burst'
                >
                  <polygon
                    points='0,-50 12,-17 44,-32 21,-3 50,12 16,17 29,46 2,21 -17,42 -9,12 -40,6 -12,-9 -29,-38 -4,-17'
                    fill='#fef08a'
                    stroke='#0a0a0a'
                    strokeWidth='3'
                    strokeLinejoin='round'
                  />
                  <polygon
                    points='0,-28 7,-9 25,-17 12,-2 28,7 9,9 16,25 1,12 -9,23 -5,6 -22,3 -6,-5 -16,-21 -2,-9'
                    fill='#ef4444'
                  />
                </g>
              </g>
            ) : (
              <g
                style={{ transformOrigin: '84px 108px' }}
                className={isMoving ? 'motion-safe:animate-luffy-arm-b' : ''}
              >
                <path
                  d={
                    isHit
                      ? 'M84 108 L116 86 L130 72'
                      : isMoving
                        ? 'M84 108 L108 130 L126 112'
                        : isJumping
                          ? 'M84 106 L118 66 L138 36'
                          : 'M84 106 L116 74 L138 44'
                  }
                  fill='none'
                  stroke='#0a0a0a'
                  strokeWidth='14.5'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
                <path
                  d={
                    isHit
                      ? 'M84 108 L116 86 L130 72'
                      : isMoving
                        ? 'M84 108 L108 130 L126 112'
                        : isJumping
                          ? 'M84 106 L118 66 L138 36'
                          : 'M84 106 L116 74 L138 44'
                  }
                  fill='none'
                  stroke='url(#luffy-skin)'
                  strokeWidth='9.5'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
                {!isMoving && !isHit ? (
                  <circle
                    cx='140'
                    cy='40'
                    r='8.5'
                    fill='url(#luffy-skin)'
                    stroke='#0a0a0a'
                    strokeWidth='2.4'
                  />
                ) : null}
              </g>
            )}

            {/* Athletic Legs & Straw Sandals (alternating stride cycle when moving!) */}
            {isJumping ? (
              <g>
                <g
                  style={{ transformOrigin: '46px 196px' }}
                  className='motion-safe:animate-luffy-hat-air'
                >
                  <path
                    d='M46 196 L28 224 L46 242'
                    fill='none'
                    stroke='#0a0a0a'
                    strokeWidth='14'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  <path
                    d='M46 196 L28 224 L46 242'
                    fill='none'
                    stroke='url(#luffy-skin)'
                    strokeWidth='9'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  <path
                    d='M38 242 L58 238 L58 245 L38 249 Z'
                    fill='#d4a359'
                    stroke='#0a0a0a'
                    strokeWidth='2'
                  />
                </g>
                <g>
                  <path
                    d='M80 196 L104 218 L86 244'
                    fill='none'
                    stroke='#0a0a0a'
                    strokeWidth='14'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  <path
                    d='M80 196 L104 218 L86 244'
                    fill='none'
                    stroke='url(#luffy-skin)'
                    strokeWidth='9'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  <path
                    d='M76 244 L98 248 L96 254 L74 250 Z'
                    fill='#d4a359'
                    stroke='#0a0a0a'
                    strokeWidth='2'
                  />
                </g>
              </g>
            ) : isMoving ? (
              <g>
                {/* Left leg striding from hip */}
                <g
                  style={{ transformOrigin: '48px 196px' }}
                  className='motion-safe:animate-luffy-leg-a'
                >
                  <path
                    d='M48 196 L40 232 L22 252'
                    fill='none'
                    stroke='#0a0a0a'
                    strokeWidth='14'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  <path
                    d='M48 196 L40 232 L22 252'
                    fill='none'
                    stroke='url(#luffy-skin)'
                    strokeWidth='9'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  <path
                    d='M10 250 L36 254 L34 261 L8 257 Z'
                    fill='#d4a359'
                    stroke='#0a0a0a'
                    strokeWidth='2'
                  />
                </g>
                {/* Right leg striding opposite phase from hip */}
                <g
                  style={{ transformOrigin: '78px 196px' }}
                  className='motion-safe:animate-luffy-leg-b'
                >
                  <path
                    d='M78 196 L94 228 L82 254'
                    fill='none'
                    stroke='#0a0a0a'
                    strokeWidth='14'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  <path
                    d='M78 196 L94 228 L82 254'
                    fill='none'
                    stroke='url(#luffy-skin)'
                    strokeWidth='9'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                  />
                  <path
                    d='M74 252 L102 256 L100 263 L72 259 Z'
                    fill='#d4a359'
                    stroke='#0a0a0a'
                    strokeWidth='2'
                  />
                </g>
              </g>
            ) : (
              <g>
                <path
                  d='M46 200 L38 256'
                  fill='none'
                  stroke='#0a0a0a'
                  strokeWidth='14.5'
                  strokeLinecap='round'
                />
                <path
                  d='M46 200 L38 256'
                  fill='none'
                  stroke='url(#luffy-skin)'
                  strokeWidth='9.5'
                  strokeLinecap='round'
                />
                <path
                  d='M80 200 L88 256'
                  fill='none'
                  stroke='#0a0a0a'
                  strokeWidth='14.5'
                  strokeLinecap='round'
                />
                <path
                  d='M80 200 L88 256'
                  fill='none'
                  stroke='url(#luffy-skin)'
                  strokeWidth='9.5'
                  strokeLinecap='round'
                />
                <g stroke='#0a0a0a' strokeWidth='2.2'>
                  <path d='M22 258 L52 258 L50 265 L20 265 Z' fill='#d4a359' />
                  <path
                    d='M32 258 L40 251 L46 258'
                    fill='none'
                    stroke='#dc2626'
                    strokeWidth='2.4'
                  />
                  <path d='M74 258 L104 258 L106 265 L76 265 Z' fill='#d4a359' />
                  <path
                    d='M82 258 L88 251 L96 258'
                    fill='none'
                    stroke='#dc2626'
                    strokeWidth='2.4'
                  />
                </g>
              </g>
            )}

            {/* Periwinkle-Blue Romance Dawn Shorts with crisp fold lines & fluffy white fur cuffs */}
            <path
              d='M36 164 L90 164 L104 208 L68 208 L63 188 L58 208 L22 208 Z'
              fill='url(#luffy-shorts)'
              stroke='#0a0a0a'
              strokeWidth='2.8'
              strokeLinejoin='round'
            />
            <path
              d='M63 166 L63 186 M44 176 L54 188 M82 176 L72 188 M32 190 L44 198 M94 190 L82 198'
              stroke='#312e81'
              strokeWidth='1.6'
              strokeLinecap='round'
            />
            <path
              d='M19 206 Q28 201 36 206 Q44 201 52 206 Q57 203 60 207 L59 216 Q50 220 40 216 Q30 220 19 215 Z'
              fill='#ffffff'
              stroke='#0a0a0a'
              strokeWidth='2.4'
            />
            <path
              d='M66 207 Q74 201 82 206 Q90 201 98 206 Q104 203 107 206 L107 215 Q96 220 86 216 Q76 220 67 216 Z'
              fill='#ffffff'
              stroke='#0a0a0a'
              strokeWidth='2.4'
            />

            {/* Classic Chapter 1 Buttoned Sleeveless Crimson Vest with V-Neck & 3 Gold Buttons */}
            <path
              d='M46 92 L80 92 L78 134 L48 134 Z'
              fill='url(#luffy-skin)'
              stroke='#0a0a0a'
              strokeWidth='2.2'
            />
            <path
              d='M52 106 Q58 109 63 106 Q68 109 74 106'
              fill='none'
              stroke='#b47852'
              strokeWidth='1.6'
            />
            <path
              d='M40 94 L52 94 L63 130 L74 94 L86 94 L92 126 L98 168 L63 176 L28 168 L34 126 Z'
              fill='url(#luffy-vest)'
              stroke='#0a0a0a'
              strokeWidth='2.8'
              strokeLinejoin='round'
            />
            <path
              d='M63 130 L63 174 M38 142 L50 156 M88 142 L76 156 M44 118 L52 132 M82 118 L74 132'
              stroke='#5c1111'
              strokeWidth='1.8'
              strokeLinecap='round'
            />
            <circle
              cx='63'
              cy='137'
              r='3.6'
              fill='#facc15'
              stroke='#0a0a0a'
              strokeWidth='1.6'
            />
            <circle
              cx='63'
              cy='150'
              r='3.6'
              fill='#facc15'
              stroke='#0a0a0a'
              strokeWidth='1.6'
            />
            <circle
              cx='63'
              cy='163'
              r='3.6'
              fill='#facc15'
              stroke='#0a0a0a'
              strokeWidth='1.6'
            />

            {/* Sculpted Neck */}
            <path
              d='M55 82 L71 82 L72 99 Q63 104 54 99 Z'
              fill='url(#luffy-skin)'
              stroke='#0a0a0a'
              strokeWidth='2.4'
            />
            <path
              d='M56 85 Q63 91 70 85 L70 91 Q63 96 56 91 Z'
              fill='#c2855c'
              opacity='0.55'
            />

            {/* Sculpted Oda-Style Head */}
            <path
              d='M35 58 C29 58, 29 73, 37 73'
              fill='url(#luffy-skin)'
              stroke='#0a0a0a'
              strokeWidth='2.4'
            />
            <path
              d='M91 58 C97 58, 97 73, 89 73'
              fill='url(#luffy-skin)'
              stroke='#0a0a0a'
              strokeWidth='2.4'
            />
            <path
              d='M36 48 C36 28, 90 28, 90 48 L88 68 C86 80, 74 89, 63 90 C52 89, 40 80, 38 68 Z'
              fill='url(#luffy-skin)'
              stroke='#0a0a0a'
              strokeWidth='2.6'
              strokeLinejoin='round'
            />

            {/* Straw Hat Behind Crown (tilts dynamically with wind when jumping!) */}
            {!isHit ? (
              <g
                style={{ transformOrigin: '63px 28px' }}
                className={isJumping ? 'motion-safe:animate-luffy-hat-air' : ''}
                transform={isAttacking ? 'translate(-2,-2) rotate(-4 63 28)' : ''}
              >
                <path
                  d='M10 42 C10 10, 116 10, 116 42 C116 56, 98 62, 88 54 L38 54 C28 62, 10 56, 10 42 Z'
                  fill='url(#straw-hat-grad)'
                  stroke='#0a0a0a'
                  strokeWidth='2.8'
                />
                <path
                  d='M20 44 L28 38 M32 24 L38 30 M63 14 L63 22 M94 24 L88 30 M106 44 L98 38'
                  stroke='#854d0e'
                  strokeWidth='1.3'
                  opacity='0.65'
                />
                <path
                  d='M35 28 C37 2, 89 2, 91 28 Z'
                  fill='url(#straw-hat-grad)'
                  stroke='#0a0a0a'
                  strokeWidth='2.8'
                />
                <path
                  d='M36 20 Q63 26 90 20 L91 28 Q63 34 35 28 Z'
                  fill='#dc2626'
                  stroke='#0a0a0a'
                  strokeWidth='2.2'
                />
              </g>
            ) : null}

            {/* Messy Spiky Black Manga Hair */}
            <path
              d='M33 57 C28 40, 36 24, 50 22 C58 16, 72 16, 78 23 C92 25, 98 42, 93 57 L88 44 L83 52 L80 38 L71 48 L65 34 L57 48 L50 37 L44 50 L39 42 Z'
              fill='#0a0a0a'
              stroke='#0a0a0a'
              strokeWidth='1.6'
              strokeLinejoin='round'
            />

            {/* Expressive Chapter 1 Oda Face */}
            {isHit ? (
              <g>
                <path
                  d='M44 54 L56 59 L44 64 M82 54 L70 59 L82 64'
                  fill='none'
                  stroke='#0a0a0a'
                  strokeWidth='2.8'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
                <path
                  d='M71 68 Q77 70 83 68 M75 66 L75 71 M79 66 L79 71'
                  stroke='#0a0a0a'
                  strokeWidth='1.4'
                  fill='none'
                />
                <path
                  d='M48 73 Q63 69 78 73 Q77 83 63 83 Q49 83 48 73 Z'
                  fill='#ffffff'
                  stroke='#0a0a0a'
                  strokeWidth='2.2'
                />
                <path
                  d='M50 78 L76 78 M56 72 L56 82 M70 72 L70 82'
                  stroke='#0a0a0a'
                  strokeWidth='1.3'
                />
                <path
                  d='M22 44 Q14 38 18 28 Q24 34 22 44 Z'
                  fill='#bae6fd'
                  stroke='#0a0a0a'
                  strokeWidth='1.6'
                />
                <path
                  d='M104 42 Q112 36 108 26 Q102 34 104 42 Z'
                  fill='#bae6fd'
                  stroke='#0a0a0a'
                  strokeWidth='1.6'
                />
              </g>
            ) : isAttacking ? (
              <g>
                <path
                  d='M43 49 L58 54 M83 49 L68 54'
                  stroke='#0a0a0a'
                  strokeWidth='2.8'
                  strokeLinecap='round'
                />
                <circle
                  cx='51'
                  cy='59'
                  r='6.2'
                  fill='#ffffff'
                  stroke='#0a0a0a'
                  strokeWidth='2'
                />
                <circle cx='52' cy='59' r='2.1' fill='#0a0a0a' />
                <circle
                  cx='75'
                  cy='59'
                  r='6.2'
                  fill='#ffffff'
                  stroke='#0a0a0a'
                  strokeWidth='2'
                />
                <circle cx='76' cy='59' r='2.1' fill='#0a0a0a' />
                <path
                  d='M63 62 L61 67 L65 67'
                  fill='none'
                  stroke='#0a0a0a'
                  strokeWidth='1.4'
                />
                <path
                  d='M71 67 Q77 69 83 67 M75 65 L75 70 M79 65 L79 70'
                  stroke='#0a0a0a'
                  strokeWidth='1.4'
                  fill='none'
                />
                <path
                  d='M47 72 Q63 69 79 72 Q77 86 63 86 Q49 86 47 72 Z'
                  fill='#991b1b'
                  stroke='#0a0a0a'
                  strokeWidth='2.2'
                />
                <path d='M49 74 L77 74' stroke='#ffffff' strokeWidth='3.2' />
              </g>
            ) : (
              /* Big bright round Oda eyes + pinpoint pupils + wide open grin + tongue */
              <g>
                <path
                  d='M45 47 Q51 43 57 47 M69 47 Q75 43 81 47'
                  fill='none'
                  stroke='#0a0a0a'
                  strokeWidth='2'
                  strokeLinecap='round'
                />
                <circle
                  cx='51'
                  cy='58'
                  r='7.2'
                  fill='#ffffff'
                  stroke='#0a0a0a'
                  strokeWidth='2'
                />
                <circle cx='51.5' cy='58.5' r='2.1' fill='#0a0a0a' />
                <circle
                  cx='75'
                  cy='58'
                  r='7.2'
                  fill='#ffffff'
                  stroke='#0a0a0a'
                  strokeWidth='2'
                />
                <circle cx='74.5' cy='58.5' r='2.1' fill='#0a0a0a' />
                <path
                  d='M63 61 L61 66 L65 66'
                  fill='none'
                  stroke='#0a0a0a'
                  strokeWidth='1.4'
                  strokeLinecap='round'
                />
                <path
                  d='M71 67 Q77 70 84 67 M75 66 L75 71 M80 66 L80 71'
                  stroke='#0a0a0a'
                  strokeWidth='1.4'
                  fill='none'
                />
                <path
                  d='M44 70 Q63 72 82 70 C80 86, 46 86, 44 70 Z'
                  fill='#9f1239'
                  stroke='#0a0a0a'
                  strokeWidth='2.2'
                />
                <path d='M46 71 Q63 73 80 71 L79 75 Q63 76 47 75 Z' fill='#ffffff' />
                <path d='M52 80 Q63 75 74 80 Q63 85 52 80 Z' fill='#fda4af' />
              </g>
            )}
          </g>
        </g>
      )}

      {/* Dramatic Manga Hit Impact Overlay */}
      {hitState.active ? (
        <g key={`impact-${hitState.count}`}>
          <rect
            x='8'
            y='8'
            width='524'
            height='344'
            fill='#ef4444'
            className='motion-safe:animate-hit-flash'
          />
          <g
            transform='translate(256, 178)'
            className='motion-safe:animate-manga-burst'
          >
            <polygon
              points='0,-54 13,-19 50,-34 23,-4 56,14 19,19 33,52 3,23 -19,48 -10,14 -48,8 -14,-10 -35,-40 -5,-19'
              fill='#ffffff'
              stroke='#0a0a0a'
              strokeWidth='3'
              strokeLinejoin='round'
            />
            <polygon
              points='0,-32 8,-10 29,-19 13,-2 33,8 10,10 19,29 2,13 -11,27 -6,8 -27,4 -8,-6 -21,-23 -3,-10'
              fill='#ef4444'
            />
            <path
              d='M-66 -44 L68 42'
              stroke='#ffffff'
              strokeWidth='6.5'
              strokeLinecap='round'
            />
            <path
              d='M-66 -44 L68 42'
              stroke='#0a0a0a'
              strokeWidth='2'
              strokeLinecap='round'
            />
          </g>
          <g transform='translate(302, 102)'>
            <text
              x='0'
              y='0'
              fill='#dc2626'
              stroke='#0a0a0a'
              strokeWidth='4.5'
              paintOrder='stroke'
              fontSize='34'
              fontWeight='900'
              fontFamily='sans-serif'
            >
              -{hitState.damage}
            </text>
          </g>
        </g>
      ) : null}

      {/* Jagged Shonen Manga Action Speech Burst (top-right) */}
      <g
        key={`${pose}-${hitState.count}`}
        transform='translate(398, 14)'
        className='motion-safe:animate-stamp-slam'
      >
        <polygon
          points='12,8 34,0 56,8 82,0 98,10 124,6 116,28 128,46 106,52 94,64 68,54 44,64 26,52 4,56 12,34 0,18'
          fill={sfx.bg}
          stroke='#0a0a0a'
          strokeWidth='3'
          strokeLinejoin='round'
        />
        <text
          x='64'
          y='31'
          textAnchor='middle'
          fill={isAttacking || isHit ? '#ffffff' : '#0a0a0a'}
          fontSize='17'
          fontWeight='900'
          fontFamily='sans-serif'
        >
          {sfx.jp}
        </text>
        <text
          x='64'
          y='45'
          textAnchor='middle'
          fill={isAttacking || isHit ? '#fef08a' : '#0a0a0a'}
          fontSize='9'
          fontWeight='900'
          fontFamily='monospace'
          letterSpacing='0.8'
        >
          {sfx.sub}
        </text>
      </g>
    </svg>
  );
};

/**
 * Interactive RPG combat demo styled as an authentic One Piece manga page
 * featuring Monkey D. Luffy (Romance Dawn).
 *
 * Uses crisp white manga page gutters, razor-sharp black ink koma borders,
 * jagged speech bubbles, and the route-provided {@linkcode CharacterService}.
 *
 * @param props - Component props.
 * @param props.service - Synchronous interpreter supplied by the route.
 */
export const CharacterPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Locale: LocaleC } = useLocale();
  const { Wrapper } = useService(service);

  return (
    <LocaleC>
      {locale => (
        <div
          style={{ colorScheme: 'light' }}
          className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#ffffff] text-[#0a0a0a]'
        >
          {/* Subtle manga halftone margin tone */}
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0 opacity-20'
            style={{
              backgroundImage: 'radial-gradient(#0a0a0a 0.9px, transparent 0.9px)',
              backgroundSize: '10px 10px',
            }}
          />

          <div className='relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <Link
                to='/machines'
                className='inline-flex items-center gap-2 border-[2.5px] border-[#0a0a0a] bg-[#ffffff] px-3 py-1.5 font-mono text-xs font-extrabold text-[#0a0a0a] shadow-[4px_4px_0_#0a0a0a] transition hover:-translate-y-0.5 hover:bg-[#fef08a]'
              >
                <ArrowLeft className='h-3.5 w-3.5' />{' '}
                {translate('nav.allMachines').to(locale)}
              </Link>
              <span className='text-2xs border-[2.5px] border-[#0a0a0a] bg-[#dc2626] px-3 py-1 font-mono font-black tracking-widest text-[#ffffff] uppercase shadow-[4px_4px_0_#0a0a0a]'>
                ONE PIECE · {translate('hero.badge').to(locale)}
              </span>
            </div>

            <header className='mt-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
              <div>
                <p className='inline-block border-[2.5px] border-[#0a0a0a] bg-[#fef08a] px-2.5 py-0.5 font-mono text-xs font-black tracking-[0.22em] text-[#0a0a0a] uppercase shadow-[3px_3px_0_#0a0a0a]'>
                  MONKEY D. LUFFY · {translate('hero.kicker').to(locale)}
                </p>
                <h1 className='mt-3 font-sans text-5xl font-black tracking-tight text-[#0a0a0a] uppercase sm:text-6xl'>
                  {translate('hero.titleLead').to(locale)}
                  <br />
                  <span className='text-[#dc2626]'>
                    {translate('hero.titleTail').to(locale)}
                  </span>
                </h1>
              </div>
              <div className='grid grid-cols-3 gap-2.5 text-center font-mono'>
                <div className='border-[3px] border-[#0a0a0a] bg-[#ffffff] px-3.5 py-2 shadow-[4px_4px_0_#0a0a0a]'>
                  <Heart className='mx-auto h-4 w-4 text-[#dc2626]' />
                  <Wrapper selector={s => s.context.hp}>
                    {hp => <p className='mt-1 text-xl font-black'>{hp}</p>}
                  </Wrapper>
                  <p className='text-3xs font-extrabold text-[#404040] uppercase'>
                    {translate('stats.hp').to(locale)}
                  </p>
                </div>
                <div className='border-[3px] border-[#0a0a0a] bg-[#ffffff] px-3.5 py-2 shadow-[4px_4px_0_#0a0a0a]'>
                  <Zap className='mx-auto h-4 w-4 text-[#ca8a04]' />
                  <Wrapper selector={s => s.context.stamina}>
                    {stamina => <p className='mt-1 text-xl font-black'>{stamina}</p>}
                  </Wrapper>
                  <p className='text-3xs font-extrabold text-[#404040] uppercase'>
                    {translate('stats.stamina').to(locale)}
                  </p>
                </div>
                <div className='border-[3px] border-[#0a0a0a] bg-[#ffffff] px-3.5 py-2 shadow-[4px_4px_0_#0a0a0a]'>
                  <Sparkles className='mx-auto h-4 w-4 text-[#0284c7]' />
                  <Wrapper selector={s => s.context.xp}>
                    {xp => <p className='mt-1 text-xl font-black'>{xp}</p>}
                  </Wrapper>
                  <p className='text-3xs font-extrabold text-[#404040] uppercase'>
                    {translate('stats.xp').to(locale)}
                  </p>
                </div>
              </div>
            </header>

            {/* Authentic Manga Page Koma Grid (crisp white gutters, sharp black frames) */}
            <div className='mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[1.12fr_0.88fr]'>
              {/* Main Action Koma Panel */}
              <div className='relative flex min-h-120 flex-col justify-between border-[3.5px] border-[#0a0a0a] bg-[#ffffff] p-4 shadow-[7px_7px_0_#0a0a0a]'>
                <div className='text-2xs flex items-center justify-between font-mono font-extrabold text-[#0a0a0a]'>
                  <span className='border-2 border-[#0a0a0a] bg-[#fef08a] px-2 py-0.5 uppercase'>
                    {translate('hero.level').to(locale)} · EAST BLUE
                  </span>
                  <Wrapper
                    selector={({ value }) => ({
                      pose: poseOf(value),
                      dead: statePathOf(value) === 'dead',
                    })}
                  >
                    {({ pose, dead }) => (
                      <span
                        className={`border-2 border-[#0a0a0a] px-2.5 py-0.5 font-black uppercase ${
                          dead
                            ? 'bg-[#dc2626] text-[#ffffff]'
                            : 'bg-[#0a0a0a] text-[#fef08a]'
                        }`}
                      >
                        {pose}
                      </span>
                    )}
                  </Wrapper>
                </div>

                <div className='relative my-3 flex flex-1 items-center justify-center'>
                  <Wrapper
                    selector={({ value, context }) => ({
                      pose: poseOf(value),
                      hp: context.hp,
                    })}
                  >
                    {({ pose, hp }) => <LuffyMangaScene pose={pose} hp={hp} />}
                  </Wrapper>
                </div>

                {/* Sharp Inked HP & Stamina Bars */}
                <div className='space-y-2.5 pt-1'>
                  <Wrapper selector={s => s.context.hp}>
                    {hp => (
                      <div>
                        <div className='text-2xs flex justify-between font-mono font-black text-[#0a0a0a]'>
                          <span>{translate('stats.health').to(locale)}</span>
                          <span>{hp}/100</span>
                        </div>
                        <div className='mt-1 h-3.5 overflow-hidden border-2 border-[#0a0a0a] bg-[#f4f4f5]'>
                          <div
                            className='h-full bg-[#dc2626] transition-[width] duration-300'
                            style={{ width: `${hp}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => s.context.stamina}>
                    {stamina => (
                      <div>
                        <div className='text-2xs flex justify-between font-mono font-black text-[#0a0a0a]'>
                          <span>{translate('stats.stamina').to(locale)}</span>
                          <span>{stamina}/100</span>
                        </div>
                        <div className='mt-1 h-3 overflow-hidden border-2 border-[#0a0a0a] bg-[#f4f4f5]'>
                          <div
                            className='h-full bg-[#facc15] transition-[width] duration-300'
                            style={{ width: `${stamina}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </Wrapper>
                </div>
              </div>

              {/* Right Manga Koma Stack: Actions Panel + Speech Bubble Log */}
              <aside className='flex flex-col gap-5'>
                <div className='border-[3.5px] border-[#0a0a0a] bg-[#ffffff] p-5 shadow-[6px_6px_0_#0a0a0a]'>
                  <p className='text-2xs font-mono font-black tracking-widest text-[#0a0a0a] uppercase'>
                    {translate('actions.title').to(locale)}
                  </p>
                  <div className='mt-3 grid grid-cols-2 gap-2.5'>
                    <Wrapper selector={s => statePathOf(s.value) !== 'alive.idle'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('MOVE')}
                          disabled={disabled}
                          className='inline-flex cursor-pointer items-center justify-center gap-2 border-2 border-[#0a0a0a] bg-[#e0f2fe] py-2.5 font-mono text-xs font-extrabold text-[#0a0a0a] shadow-[3px_3px_0_#0a0a0a] transition hover:-translate-y-0.5 hover:bg-[#bae6fd] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none'
                        >
                          <Footprints className='h-4 w-4 text-[#0284c7]' />{' '}
                          {translate('actions.move').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => statePathOf(s.value) !== 'alive.moving'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('RETURN')}
                          disabled={disabled}
                          className='cursor-pointer border-2 border-[#0a0a0a] bg-[#ffffff] py-2.5 font-mono text-xs font-extrabold text-[#0a0a0a] shadow-[3px_3px_0_#0a0a0a] transition hover:-translate-y-0.5 hover:bg-[#f4f4f5] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none'
                        >
                          {translate('actions.return').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper
                      selector={s => {
                        const state = statePathOf(s.value);
                        return state === 'dead' || state === 'alive.jumping';
                      }}
                    >
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('JUMP')}
                          disabled={disabled}
                          className='cursor-pointer border-2 border-[#0a0a0a] bg-[#ffffff] py-2.5 font-mono text-xs font-extrabold text-[#0a0a0a] shadow-[3px_3px_0_#0a0a0a] transition hover:-translate-y-0.5 hover:bg-[#f4f4f5] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none'
                        >
                          {translate('actions.jump').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper
                      selector={s => statePathOf(s.value) !== 'alive.jumping'}
                    >
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('LAND')}
                          disabled={disabled}
                          className='cursor-pointer border-2 border-[#0a0a0a] bg-[#ffffff] py-2.5 font-mono text-xs font-extrabold text-[#0a0a0a] shadow-[3px_3px_0_#0a0a0a] transition hover:-translate-y-0.5 hover:bg-[#f4f4f5] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none'
                        >
                          {translate('actions.land').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper
                      selector={({ value, context }) => {
                        const state = statePathOf(value);
                        return (
                          state === 'dead' ||
                          state === 'alive.attacking' ||
                          context.stamina < 20
                        );
                      }}
                    >
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('ATTACK')}
                          disabled={disabled}
                          className='inline-flex cursor-pointer items-center justify-center gap-2 border-2 border-[#0a0a0a] bg-[#dc2626] py-2.5 font-mono text-xs font-black text-[#ffffff] shadow-[3px_3px_0_#0a0a0a] transition hover:-translate-y-0.5 hover:bg-[#b91c1c] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none'
                        >
                          <Swords className='h-4 w-4' />{' '}
                          {translate('actions.attack').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper
                      selector={({ value, context }) =>
                        statePathOf(value) === 'dead' || context.stamina >= 100
                      }
                    >
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('REFILL')}
                          disabled={disabled}
                          className='inline-flex cursor-pointer items-center justify-center gap-2 border-2 border-[#0a0a0a] bg-[#fef08a] py-2.5 font-mono text-xs font-extrabold text-[#0a0a0a] shadow-[3px_3px_0_#0a0a0a] transition hover:-translate-y-0.5 hover:bg-[#fde047] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none'
                        >
                          <Zap className='h-4 w-4' />{' '}
                          {translate('actions.refill').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => statePathOf(s.value) === 'dead'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('HIT')}
                          disabled={disabled}
                          className='inline-flex cursor-pointer items-center justify-center gap-2 border-2 border-[#0a0a0a] bg-[#fee2e2] py-2.5 font-mono text-xs font-extrabold text-[#991b1b] shadow-[3px_3px_0_#0a0a0a] transition hover:-translate-y-0.5 hover:bg-[#fecaca] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none'
                        >
                          <Shield className='h-4 w-4' />{' '}
                          {translate('actions.takeHit').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => statePathOf(s.value) === 'dead'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('HEAL')}
                          disabled={disabled}
                          className='cursor-pointer border-2 border-[#0a0a0a] bg-[#dcfce7] py-2.5 font-mono text-xs font-extrabold text-[#166534] shadow-[3px_3px_0_#0a0a0a] transition hover:-translate-y-0.5 hover:bg-[#bbf7d0] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-35 disabled:shadow-none'
                        >
                          {translate('actions.heal').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => statePathOf(s.value) !== 'dead'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('REVIVE')}
                          disabled={disabled}
                          className='col-span-2 inline-flex cursor-pointer items-center justify-center gap-2 border-2 border-[#0a0a0a] bg-[#0a0a0a] py-2.5 font-mono text-xs font-black text-[#fef08a] shadow-[3px_3px_0_#dc2626] transition hover:-translate-y-0.5 hover:bg-[#262626] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-30 disabled:shadow-none'
                        >
                          <Skull className='h-4 w-4' />{' '}
                          {translate('actions.revive').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                  </div>
                </div>

                {/* Manga Speech-Bubble Dialogue Koma */}
                <div className='relative border-[3.5px] border-[#0a0a0a] bg-[#ffffff] p-5 shadow-[6px_6px_0_#0a0a0a]'>
                  <p className='text-2xs font-mono font-black tracking-widest text-[#404040] uppercase'>
                    {translate('log.title').to(locale)}
                  </p>
                  <div className='relative mt-3 rounded-[1.75rem] border-[2.5px] border-[#0a0a0a] bg-[#ffffff] px-4 py-3'>
                    <Wrapper selector={s => s.context.message}>
                      {message => (
                        <p className='min-h-10 font-sans text-sm leading-snug font-extrabold text-[#0a0a0a] uppercase'>
                          {message}
                        </p>
                      )}
                    </Wrapper>
                  </div>
                  <div className='text-3xs mt-3 flex flex-wrap gap-1.5 font-mono font-extrabold'>
                    <Wrapper selector={s => poseOf(s.value)}>
                      {pose => (
                        <span className='border-2 border-[#0a0a0a] bg-[#fef08a] px-2 py-0.5 text-[#0a0a0a]'>
                          alive.{pose === 'defeated' ? '—' : pose}
                        </span>
                      )}
                    </Wrapper>
                    <span className='border border-[#0a0a0a] bg-[#f4f4f5] px-2 py-0.5 text-[#262626]'>
                      inherited HIT
                    </span>
                    <span className='border border-[#0a0a0a] bg-[#f4f4f5] px-2 py-0.5 text-[#262626]'>
                      entry: spendStamina
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}
    </LocaleC>
  );
};
