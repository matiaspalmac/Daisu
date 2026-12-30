import Logo from '@/components/logo'

/** The frame of the four pages to enter, register and recover the password. */
export default function AuthCard({ title, text, footer, children }: { title: string; text?: string; footer?: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="w-full max-w-sm py-8">
            <Logo className="h-14 w-auto mx-auto mb-4" />
            <h1 className="text-2xl font-extrabold leading-tight text-center mb-6">{title}</h1>
            <div className="panel p-6 shadow-[0_4px_24px_var(--shadow)]">
                {text && <p className="text-sm mb-4 leading-relaxed text-[var(--text2)]">{text}</p>}
                {children}
                {footer && <div className="mt-5 pt-4 text-center text-sm border-t border-[var(--border)] text-[var(--text2)]">{footer}</div>}
            </div>
        </div>
    )
}
