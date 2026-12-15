import { cn } from 'cn';
import { useEffect, useRef, type CSSProperties } from 'react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { Card } from '#/ui/components/card';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { PHILOSOPHY } from '../-data';
import { PhilosophyVisual } from './illustrations';
import { Kicker } from './Kicker';

/** Matches Tailwind's `md` breakpoint, only when motion is allowed. */
const PHILOSOPHY_SCROLL_QUERY =
  '(min-width: 768px) and (prefers-reduced-motion: no-preference)';

const CARD_REVEAL_DURATION_MS = 1800;
const REVERSE_DELAY_RATIO = 0.25;

const SCROLL_KEYS = new Set([
  ' ',
  'PageDown',
  'PageUp',
  'ArrowDown',
  'ArrowUp',
  'Home',
  'End',
]);

const usePhilosophyScrollProgress = (ref: { current: HTMLDivElement | null }) => {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const media = window.matchMedia(PHILOSOPHY_SCROLL_QUERY);
    let frame = 0;
    let animationFrame = 0;
    let animationStart = 0;
    let locked = false;
    let completed = false;
    let wasBelowCenter = false;
    let lockedY = 0;
    let previousHtmlOverflow = '';
    let previousBodyOverflow = '';

    const applyProgress = (value: number) => {
      element.style.setProperty('--philosophy-progress', value.toFixed(4));
    };

    const lockPageScroll = () => {
      const html = document.documentElement;
      const body = document.body;
      previousHtmlOverflow = html.style.overflow;
      previousBodyOverflow = body.style.overflow;
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      html.style.setProperty('scrollbar-gutter', 'stable');
    };

    const unlockPageScroll = () => {
      const html = document.documentElement;
      const body = document.body;
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      html.style.removeProperty('scrollbar-gutter');
    };

    const isCenteredOrAbove = () => {
      const rect = element.getBoundingClientRect();
      const centeredTop = (window.innerHeight - rect.height) / 2;
      return rect.top <= centeredTop;
    };

    const lockAtCenter = () => {
      const rect = element.getBoundingClientRect();
      const centeredTop = (window.innerHeight - rect.height) / 2;
      lockedY = Math.round(window.scrollY + rect.top - centeredTop);
      locked = true;
      wasBelowCenter = false;
      window.scrollTo(0, lockedY);
      lockPageScroll();
      applyProgress(0);
      animationStart = performance.now();
      cancelAnimationFrame(animationFrame);

      const step = (now: number) => {
        if (!locked) return;
        const t = Math.min(1, (now - animationStart) / CARD_REVEAL_DURATION_MS);
        const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        applyProgress(eased);

        if (t >= 1) {
          locked = false;
          completed = true;
          unlockPageScroll();
          applyProgress(1);
          return;
        }

        animationFrame = requestAnimationFrame(step);
      };

      animationFrame = requestAnimationFrame(step);
    };

    const update = () => {
      frame = 0;

      if (!media.matches) {
        element.style.removeProperty('--philosophy-progress');
        if (locked) unlockPageScroll();
        locked = false;
        cancelAnimationFrame(animationFrame);
        return;
      }

      if (locked) return;

      const rect = element.getBoundingClientRect();

      if (completed) {
        const centeredTop = (window.innerHeight - rect.height) / 2;
        const reverseRange = rect.height;
        const reverseDelay = rect.height * REVERSE_DELAY_RATIO;
        const reverseDistance = Math.max(1, reverseRange - reverseDelay);
        const raw =
          reverseRange > 0
            ? 1 -
              (rect.top - centeredTop - reverseDelay) /
                (reverseDistance * (1 / (1 - REVERSE_DELAY_RATIO) ** 3))
            : 1;
        const progress = Math.min(1, Math.max(0, raw));

        if (progress <= 0) {
          completed = false;
          wasBelowCenter = true;
          applyProgress(0);
        } else {
          applyProgress(progress);
        }
        return;
      }

      applyProgress(0);

      const center = rect.top + rect.height / 2;
      const isBelow = center > window.innerHeight / 2;

      if (wasBelowCenter && !isBelow) {
        lockAtCenter();
        return;
      }

      wasBelowCenter = isBelow;
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    const onWheel = (event: WheelEvent) => {
      if (locked) event.preventDefault();
    };

    const onTouchMove = (event: TouchEvent) => {
      if (locked) event.preventDefault();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (locked && SCROLL_KEYS.has(event.key)) event.preventDefault();
    };

    const onMediaChange = () => {
      if (media.matches && !locked && !completed) {
        if (isCenteredOrAbove()) {
          completed = true;
          applyProgress(1);
        } else {
          wasBelowCenter = true;
          applyProgress(0);
        }
      }
      schedule();
    };

    if (media.matches) {
      if (isCenteredOrAbove()) {
        completed = true;
        applyProgress(1);
      } else {
        wasBelowCenter = true;
        applyProgress(0);
      }
    } else {
      element.style.removeProperty('--philosophy-progress');
    }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    media.addEventListener('change', onMediaChange);

    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(element);

    return () => {
      if (locked) unlockPageScroll();
      if (frame) cancelAnimationFrame(frame);
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
      media.removeEventListener('change', onMediaChange);
      observer?.disconnect();
    };
  }, [ref]);
};

export const PhilosophySection: FC = () => {
  const { Locale: LocaleC } = useLocale();
  const scrollRef = useRef<HTMLDivElement>(null);
  usePhilosophyScrollProgress(scrollRef);

  return (
    <LocaleC>
      {locale => {
        const items = translate('philosophy.items').to(locale);

        return (
          <section id='philosophy' className='scroll-mt-24 space-y-10'>
            <div className='reveal-fade space-y-3'>
              <Kicker>{translate('philosophy.kicker').to(locale)}</Kicker>
              <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
                {translate('philosophy.title').to(locale)}
              </h2>
            </div>

            <div
              ref={scrollRef}
              className='grid w-full grid-cols-1 gap-6 md:grid-cols-3'
            >
              {PHILOSOPHY.map((item, index) => {
                const order = PHILOSOPHY.length - 1 - index;

                return (
                  <Card
                    key={item.id}
                    className='max-md:reveal md:motion-safe:philosophy-card overflow-hidden p-0'
                    style={
                      {
                        '--card-start': `${order / PHILOSOPHY.length}`,
                        '--card-scale': `${PHILOSOPHY.length}`,
                      } as CSSProperties
                    }
                  >
                    <div className='border-mono-line/60 bg-mono-bg/40 border-b p-4'>
                      <PhilosophyVisual
                        kind={item.id}
                        ariaLabel={items[item.id].title}
                      />
                    </div>

                    <div className='space-y-3 p-6'>
                      <h3
                        className={cn('font-mono text-base font-bold', item.accent)}
                      >
                        {items[item.id].title}
                      </h3>
                      <p className='text-mono-orange-light font-sans text-sm font-semibold'>
                        {items[item.id].lead}
                      </p>
                      <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                        {items[item.id].body}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        );
      }}
    </LocaleC>
  );
};
