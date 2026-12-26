import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Package,
  ReceiptText,
  RotateCcw,
  X,
} from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-checkout.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { CheckoutService } from './-service';

/**
 * Props accepted by {@linkcode CheckoutPage}.
 */
type Props = { service: CheckoutService };

/**
 * Ordered funnel steps rendered in the progress tracker.
 */
const STEPS = ['cart', 'shipping', 'payment', 'processing', 'success'] as const;

/**
 * Machine states with a human-readable label; other states keep their raw
 * name in the receipt.
 */
const LABELED = [
  'cart',
  'shipping',
  'payment',
  'processing',
  'success',
  'failed',
] as const;

type Labeled = (typeof LABELED)[number];

/**
 * Checks whether a machine state has a translated label.
 *
 * @param state - Machine state name.
 *
 * @returns `true` when the state belongs to {@linkcode LABELED}.
 */
const hasLabel = (state: string): state is Labeled =>
  (LABELED as readonly string[]).includes(state);

/**
 * Catalog shown on the shelf; each entry's `price` is sent with the `ADD`
 * event and its `id` selects the translated name.
 */
const PRODUCTS = [
  { id: 'notebook', price: 18 },
  { id: 'pencil', price: 9 },
  { id: 'lamp', price: 32 },
] as const;

/**
 * Interactive checkout funnel demo.
 *
 * Renders the product shelf, the step tracker, navigation controls and a live
 * receipt, driven by the route-provided {@linkcode CheckoutService}.
 *
 * @param props - Component props.
 * @param props.service - Synchronous interpreter supplied by the route.
 */
export const CheckoutPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Locale: LocaleC } = useLocale();
  const { Wrapper } = useService(service);

  return (
    <LocaleC>
      {locale => {
        const labels = translate('tracker.labels').to(locale);
        const products = translate('shelf.products').to(locale);

        return (
          <>
            <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#101812] text-[#eef4ea]'>
              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-0 opacity-[0.12]'
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(45deg, transparent 0 18px, #a6e22e 18px 19px)',
                }}
              />
              <div className='relative mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14'>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                  <Link
                    to='/machines'
                    className='hover:text-mono-green inline-flex items-center gap-2 font-mono text-xs text-[#8da08f] transition-colors'
                  >
                    <ArrowLeft className='h-3.5 w-3.5' />{' '}
                    {translate('nav.allMachines').to(locale)}
                  </Link>
                  <span className='text-2xs rounded-full border border-[#2e4433] bg-[#152119] px-3 py-1 font-mono tracking-widest text-[#a8c3a9] uppercase'>
                    {translate('hero.badge').to(locale)}
                  </span>
                </div>

                <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
                  <div>
                    <p className='text-mono-green font-mono text-xs tracking-[0.3em] uppercase'>
                      {translate('hero.kicker').to(locale)}
                    </p>
                    <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
                      {translate('hero.titleLead').to(locale)}
                      <br />
                      <span className='text-mono-green'>
                        {translate('hero.titleTail').to(locale)}
                      </span>
                    </h1>
                    <p className='mt-3 max-w-5xl font-sans text-sm leading-relaxed text-[#a8bda9]'>
                      {translate('hero.body').to(locale)}
                    </p>
                  </div>
                  <div className='text-right'>
                    <p className='text-2xs font-mono tracking-widest text-[#8da08f] uppercase'>
                      {translate('summary.total').to(locale)}
                    </p>
                    <Wrapper selector={s => s.context.total}>
                      {total => (
                        <p className='text-mono-yellow font-mono text-4xl font-bold'>
                          €{total}
                        </p>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => s.context.items}>
                      {items => (
                        <p className='text-2xs font-mono text-[#8da08f]'>
                          {translate('summary.items', { count: items }).to(locale)}
                        </p>
                      )}
                    </Wrapper>
                  </div>
                </header>

                <Wrapper selector={s => String(s.value)}>
                  {state => {
                    const stepIndex = STEPS.indexOf(state as (typeof STEPS)[number]);
                    const activeIndex = state === 'failed' ? 2 : stepIndex;

                    return (
                      <div className='mt-9 flex items-center gap-1 overflow-x-auto pb-2'>
                        {STEPS.map((step, index) => {
                          const done = activeIndex > index;
                          const active =
                            state === step ||
                            (state === 'failed' && step === 'payment');
                          return (
                            <div
                              key={step}
                              className='flex min-w-0 flex-1 items-center gap-1'
                            >
                              <div
                                className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-3 py-2 ${
                                  active
                                    ? 'border-mono-green/60 bg-mono-green/10'
                                    : done
                                      ? 'border-[#2e4433] bg-[#152119]'
                                      : 'border-[#223026] bg-[#0d1510]'
                                }`}
                              >
                                <span
                                  className={`text-3xs flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono ${
                                    done
                                      ? 'border-mono-green bg-mono-green text-[#101812]'
                                      : active
                                        ? 'border-mono-green text-mono-green'
                                        : 'border-[#3a5240] text-[#6d846f]'
                                  }`}
                                >
                                  {done ? <Check className='h-3 w-3' /> : index + 1}
                                </span>
                                <span className='text-2xs truncate font-mono text-[#c9dbc9]'>
                                  {labels[step]}
                                </span>
                              </div>
                              {index < STEPS.length - 1 ? (
                                <ArrowRight className='h-3 w-3 shrink-0 text-[#3a5240]' />
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    );
                  }}
                </Wrapper>

                <div className='mt-6 grid w-full max-w-7xl grid-cols-1 gap-6 lg:grid-cols-[1.05fr_0.95fr]'>
                  <div className='rounded-2xl border border-[#2e4433] bg-[#152119] p-5 sm:p-6'>
                    <p className='text-2xs font-mono tracking-widest text-[#8da08f] uppercase'>
                      {translate('shelf.title').to(locale)}
                    </p>
                    <div className='mt-3 space-y-2'>
                      {PRODUCTS.map(product => (
                        <button
                          key={product.id}
                          type='button'
                          onClick={() =>
                            service.send({ type: 'ADD', payload: product.price })
                          }
                          className='group hover:border-mono-green/40 flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#2e4433] bg-[#101812] px-4 py-3 text-left transition hover:bg-[#17261b]'
                        >
                          <span>
                            <span className='block font-sans text-sm font-semibold'>
                              {products[product.id]}
                            </span>
                            <span className='text-2xs font-mono text-[#8da08f]'>
                              {translate('shelf.addToBasket').to(locale)}
                            </span>
                          </span>
                          <span className='text-mono-yellow font-mono text-sm'>
                            €{product.price}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className='mt-5 grid grid-cols-2 gap-2'>
                      <Wrapper
                        selector={s => {
                          const state = String(s.value);
                          return state === 'cart' || state === 'success';
                        }}
                      >
                        {disabled => (
                          <button
                            type='button'
                            onClick={() => service.send('BACK')}
                            disabled={disabled}
                            className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#2e4433] py-2.5 font-mono text-xs text-[#a8bda9] transition hover:bg-[#17261b] disabled:cursor-not-allowed disabled:opacity-30'
                          >
                            <ArrowLeft className='h-4 w-4' />{' '}
                            {translate('shelf.back').to(locale)}
                          </button>
                        )}
                      </Wrapper>
                      <Wrapper
                        selector={s =>
                          !['cart', 'shipping'].includes(String(s.value))
                        }
                      >
                        {disabled => (
                          <button
                            type='button'
                            onClick={() => service.send('NEXT')}
                            disabled={disabled}
                            className='bg-mono-green inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 font-mono text-xs font-bold text-[#101812] transition hover:bg-[#b9f054] disabled:cursor-not-allowed disabled:opacity-30'
                          >
                            {translate('shelf.next').to(locale)}{' '}
                            <ArrowRight className='h-4 w-4' />
                          </button>
                        )}
                      </Wrapper>
                      <Wrapper selector={s => String(s.value) !== 'payment'}>
                        {disabled => (
                          <button
                            type='button'
                            onClick={() => service.send('PAY')}
                            disabled={disabled}
                            className='bg-mono-yellow inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 font-mono text-xs font-bold text-[#101812] transition hover:bg-[#f1e894] disabled:cursor-not-allowed disabled:opacity-30'
                          >
                            <CreditCard className='h-4 w-4' />{' '}
                            {translate('shelf.pay').to(locale)}
                          </button>
                        )}
                      </Wrapper>
                      <Wrapper
                        selector={s => {
                          const state = String(s.value);
                          return {
                            failed: state === 'failed',
                            disabled: !['processing', 'failed'].includes(state),
                          };
                        }}
                      >
                        {({ failed, disabled }) => (
                          <button
                            type='button'
                            onClick={() => service.send(failed ? 'RETRY' : 'FAIL')}
                            disabled={disabled}
                            className='text-mono-red inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5c3038] py-2.5 font-mono text-xs transition hover:bg-[#2a151a] disabled:cursor-not-allowed disabled:opacity-30'
                          >
                            <X className='h-4 w-4' />{' '}
                            {failed
                              ? translate('shelf.retry').to(locale)
                              : translate('shelf.fail').to(locale)}
                          </button>
                        )}
                      </Wrapper>
                    </div>
                    <button
                      type='button'
                      onClick={() => service.send('RESET')}
                      className='mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#2e4433] py-2.5 font-mono text-xs text-[#8da08f] transition hover:bg-[#17261b]'
                    >
                      <RotateCcw className='h-4 w-4' />{' '}
                      {translate('shelf.newBasket').to(locale)}
                    </button>
                  </div>

                  <div className='relative'>
                    {/* 2D Thermal Receipt Printer Slot */}
                    <div
                      aria-hidden='true'
                      className='mx-auto max-w-sm rounded-t-2xl border border-[#3a5240] bg-linear-to-b from-[#233328] to-[#152018] px-5 pt-4 pb-3 shadow-lg'
                    >
                      <div className='flex items-center justify-between'>
                        <span className='text-3xs font-mono tracking-[0.25em] text-[#8da08f] uppercase'>
                          POS THERMAL · 80MM
                        </span>
                        <Wrapper selector={s => String(s.value)}>
                          {state => (
                            <span
                              className={`h-2 w-2 rounded-full ${
                                state === 'processing'
                                  ? 'bg-mono-yellow motion-safe:animate-pulse'
                                  : state === 'success'
                                    ? 'bg-mono-green shadow-[0_0_8px_#a6e22e]'
                                    : state === 'failed'
                                      ? 'bg-mono-red'
                                      : 'bg-[#4d6954]'
                              }`}
                            />
                          )}
                        </Wrapper>
                      </div>
                      <div className='mt-2.5 h-2 rounded-full bg-[#090e0a] shadow-inner' />
                    </div>

                    <div className='relative mx-auto -mt-1 max-w-sm overflow-hidden rounded-b-xs bg-[#f4f0e4] p-6 font-mono text-[#25302a] shadow-2xl shadow-black/50'>
                      {/* Slammed PAID / DECLINED ink stamp */}
                      <Wrapper selector={s => String(s.value)}>
                        {state =>
                          state === 'success' ? (
                            <div className='motion-safe:animate-stamp-slam pointer-events-none absolute top-16 right-5 rounded-md border-4 border-[#2e7d32] px-3 py-1 text-lg font-black tracking-widest text-[#2e7d32] uppercase opacity-80'>
                              PAID
                            </div>
                          ) : state === 'failed' ? (
                            <div className='motion-safe:animate-stamp-slam pointer-events-none absolute top-16 right-5 rounded-md border-4 border-[#c62828] px-3 py-1 text-base font-black tracking-widest text-[#c62828] uppercase opacity-85'>
                              DECLINED
                            </div>
                          ) : null
                        }
                      </Wrapper>

                      <div className='flex items-center justify-between border-b border-dashed border-[#b9b5a6] pb-3'>
                        <ReceiptText className='h-5 w-5' />
                        <span className='text-2xs tracking-[0.2em] uppercase'>
                          monokai store
                        </span>
                        <span className='text-2xs'>#2048</span>
                      </div>
                      <div className='mt-4 space-y-2 text-xs'>
                        <div className='flex justify-between'>
                          <span className='text-[#6f7368]'>
                            {translate('receipt.items').to(locale)}
                          </span>
                          <Wrapper selector={s => s.context.items}>
                            {items => <span>{items}</span>}
                          </Wrapper>
                        </div>
                        <div className='flex justify-between'>
                          <span className='text-[#6f7368]'>
                            {translate('receipt.shipping').to(locale)}
                          </span>
                          <Wrapper
                            selector={s =>
                              String(s.value) === 'cart'
                                ? '—'
                                : translate('receipt.free').to(locale)
                            }
                          >
                            {shipping => <span>{shipping}</span>}
                          </Wrapper>
                        </div>
                        <div className='flex justify-between'>
                          <span className='text-[#6f7368]'>
                            {translate('receipt.status').to(locale)}
                          </span>
                          <Wrapper selector={s => String(s.value)}>
                            {status => (
                              <span>
                                {hasLabel(status) ? labels[status] : status}
                              </span>
                            )}
                          </Wrapper>
                        </div>
                      </div>
                      <div className='my-4 border-t border-dashed border-[#b9b5a6]' />
                      <div className='flex items-end justify-between'>
                        <span className='text-2xs tracking-widest uppercase'>
                          {translate('summary.total').to(locale)}
                        </span>
                        <Wrapper selector={s => s.context.total}>
                          {total => (
                            <span className='text-3xl font-bold'>€{total}</span>
                          )}
                        </Wrapper>
                      </div>
                      <Wrapper selector={s => s.context.receipt}>
                        {receipt =>
                          receipt ? (
                            <p className='text-3xs mt-4 rounded bg-[#e5dfcd] p-2 leading-relaxed'>
                              {receipt}
                            </p>
                          ) : null
                        }
                      </Wrapper>
                      <Wrapper selector={s => s.context.message}>
                        {message => (
                          <p className='text-3xs mt-5 leading-relaxed text-[#6f7368]'>
                            {message}
                          </p>
                        )}
                      </Wrapper>
                      {/* Realistic 2D receipt barcode */}
                      <div
                        aria-hidden='true'
                        className='mt-5 h-7 w-full opacity-75'
                        style={{
                          backgroundImage:
                            'repeating-linear-gradient(90deg, #25302a 0 2px, transparent 2px 4px, #25302a 4px 5px, transparent 5px 8px, #25302a 8px 11px, transparent 11px 13px)',
                        }}
                      />
                      <div className='text-3xs mt-3 flex items-center justify-between text-[#6f7368]'>
                        <Package className='h-4 w-4' />
                        <span>{translate('receipt.thanks').to(locale)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      }}
    </LocaleC>
  );
};
