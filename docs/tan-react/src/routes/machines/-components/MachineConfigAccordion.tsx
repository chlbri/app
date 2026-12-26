import { ChevronDown, FileJson2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import { highlightCode } from '#/content/highlight';
import { translate } from '#/routes/machines/-i18n/machines.i18n';
import { cn } from '#/ui/cn';
import { useLocale } from '#locale';
import type { FC } from '#types';

/**
 * Collapsible panel that renders a machine configuration as JSON.
 *
 * The component is presentational: the owning machine route passes its own
 * config. The panel animates open and closed with a grid-row transition and
 * floats above the page, so inspecting a large config never stretches the
 * page. The trigger stays sticky below the site header.
 *
 * @param props - Component props.
 * @param props.config - Machine configuration object to serialise and display.
 *
 * @returns A sticky disclosure button with an animated overlay panel.
 */
export const MachineConfigAccordion: FC<{ config: unknown }> = ({ config }) => {
  const { Locale: LocaleC } = useLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const buttonId = useId();
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const root = rootRef.current;
      if (root && event.target instanceof Node && !root.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;

      setOpen(false);
      buttonRef.current?.focus();
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <LocaleC>
      {locale => (
        <section
          aria-label={translate('config.aria').to(locale)}
          className='sticky top-25 z-40 border-white/10 bg-[#171812] px-4 py-2 sm:top-15 sm:px-8'
        >
          <div className='mx-auto max-w-6xl'>
            <div ref={rootRef} className='relative'>
              <button
                ref={buttonRef}
                id={buttonId}
                type='button'
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen(value => !value)}
                className='flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/3 px-4 py-2 text-left transition hover:bg-white/6'
              >
                <span className='flex items-center gap-2'>
                  <FileJson2 className='text-mono-orange-light h-4 w-4 shrink-0' />
                  <span className='text-mono-fg font-mono text-xs font-semibold tracking-widest uppercase'>
                    {translate('config.label').to(locale)}
                  </span>
                </span>
                <ChevronDown
                  className={cn(
                    'text-mono-comment h-4 w-4 shrink-0 transition-transform duration-300 motion-reduce:transition-none',
                    open && 'rotate-180',
                  )}
                />
              </button>

              <div
                id={panelId}
                role='region'
                aria-labelledby={buttonId}
                aria-hidden={!open}
                inert={!open}
                className={cn(
                  'absolute inset-x-0 top-full z-50 grid pt-2 transition-[grid-template-rows] duration-500 ease-in-out motion-reduce:transition-none',
                  open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                )}
              >
                <div
                  className={cn(
                    'min-h-0 overflow-hidden overscroll-contain rounded-b-3xl border border-white/10 bg-[#171812]/75 shadow-2xl shadow-black/60 backdrop-blur-md transition-opacity duration-700 ease-in-out motion-reduce:transition-none',
                    open ? 'opacity-100' : 'opacity-0',
                  )}
                >
                  <pre
                    tabIndex={0}
                    role='region'
                    aria-label={translate('config.jsonAria').to(locale)}
                    className='text-mono-fg [&_.tok-keyword]:text-mono-fg [&_.tok-number]:text-mono-fg [&_.tok-string]:text-mono-fg max-h-[70dvh] overflow-auto overscroll-contain p-4 font-mono text-xs leading-relaxed sm:p-6'
                  >
                    <code>
                      {highlightCode(JSON.stringify(config, null, 2), 'json').map(
                        (token, index) => (
                          <span key={index} className={token.className}>
                            {token.text}
                          </span>
                        ),
                      )}
                    </code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </LocaleC>
  );
};
