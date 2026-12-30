import Image from 'next/image';

/** `image` is the name of a 720x480 illustration in public/brand. */
export default function PageHeader({ title, subtitle, image, children }: { title: string; subtitle?: string; image?: string; children?: React.ReactNode }) {
  if (image) {
    return (
      <div className="flex flex-col sm:flex-row items-center gap-6 mb-10">
        <div className="flex-1 w-full text-center sm:text-left">
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-none mb-3" style={{ color: 'var(--text)' }}>{title}</h1>
          {subtitle && <p className="max-w-md mx-auto sm:mx-0" style={{ color: 'var(--text2)' }}>{subtitle}</p>}
          {children}
        </div>
        <Image src={`/brand/${image}.webp`} alt="" width={720} height={480} priority className="w-64 sm:w-72 lg:w-80 h-auto flex-shrink-0" />
      </div>
    );
  }

  return (
    <div className="relative text-center mb-10">
      <Image src="/brand/stickers/hola.webp" alt="" width={441} height={224} sizes="208px" className="hidden lg:block absolute left-0 top-0 w-32 h-auto -rotate-6" />
      <Image src="/brand/stickers/smile.webp" alt="" width={337} height={337} sizes="208px" className="hidden lg:block absolute right-4 top-0 w-20 h-auto rotate-6" />
      <h1 className="text-3xl sm:text-4xl font-extrabold mb-2" style={{ color: 'var(--text)' }}>{title}</h1>
      {subtitle && <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--text2)' }}>{subtitle}</p>}
      {children}
    </div>
  );
}
