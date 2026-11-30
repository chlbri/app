export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className='border-mono-line bg-mono-panel text-mono-comment border-t px-4 py-6 backdrop-blur-xl'>
      <div className='mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center font-sans sm:flex-row sm:text-left'>
        <p className='m-0 text-sm'>
          &copy; {year} chlbri — the{' '}
          <span className='text-mono-orange-light'>bemedev/app*</span> family. MIT.
        </p>

        <div className='flex items-center gap-4 text-sm'>
          <a
            href='https://bemedev-app-reactjs.vercel.app'
            target='_blank'
            rel='noreferrer'
            className='text-mono-comment hover:text-mono-orange-light inline-flex min-h-6 items-center transition-colors'
          >
            React demo
          </a>
          <a
            href='https://app-solidjs.vercel.app'
            target='_blank'
            rel='noreferrer'
            className='text-mono-comment hover:text-mono-orange-light inline-flex min-h-6 items-center transition-colors'
          >
            Solid demo
          </a>
          <a
            href='https://github.com/chlbri/app/tree/main/docs/markdown'
            target='_blank'
            rel='noreferrer'
            className='text-mono-comment hover:text-mono-orange-light inline-flex min-h-6 items-center transition-colors'
          >
            Written docs
          </a>
        </div>

        <p className='text-mono-orange-light m-0 font-mono text-xs font-bold tracking-wider uppercase'>
          Built with TanStack Start + @bemedev/app
        </p>
      </div>
    </footer>
  );
}
