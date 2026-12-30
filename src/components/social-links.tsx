import { InstagramLogoIcon, TiktokLogoIcon } from '@phosphor-icons/react/ssr';
import { INSTAGRAM_URL, TIKTOK_URL } from '@/lib/constants/contact';

const SOCIALS = [
  { href: INSTAGRAM_URL, label: 'Instagram', icon: InstagramLogoIcon },
  { href: TIKTOK_URL, label: 'TikTok', icon: TiktokLogoIcon },
];

export default function SocialLinks() {
  return (
    <div className="flex items-center gap-2">
      {SOCIALS.map(s => (
        <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
          className="w-11 h-11 rounded-full flex items-center justify-center bg-[#FFC531] text-[#130F54] transition-transform hover:-rotate-6 hover:scale-105">
          <s.icon size={24} weight="bold" />
        </a>
      ))}
    </div>
  );
}
