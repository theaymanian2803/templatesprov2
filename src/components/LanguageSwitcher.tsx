import { useTranslation } from 'react-i18next'
import { Check, ChevronDown, Globe } from '@/components/ui/icons'
import { setLanguage, type Lang } from '@/i18n'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const LANGUAGES: { code: Lang; label: string; short: string }[] = [
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ar', label: 'العربية', short: 'AR' },
]

const currentLang = (lang: string): Lang => (['ar', 'en'].includes(lang) ? (lang as Lang) : 'fr')

const LanguageSwitcher = () => {
  const { i18n } = useTranslation()
  const current = currentLang(i18n.language)
  const active = LANGUAGES.find((l) => l.code === current) ?? LANGUAGES[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Language / Langue / اللغة"
          className="group inline-flex h-10 items-center gap-1.5 rounded-full border border-white/80 bg-white/80 px-3 font-slab text-xs font-bold tracking-[-0.01em] text-[#26301D] shadow-[0_4px_12px_-8px_rgba(30,42,20,0.22)] backdrop-blur-md transition-colors hover:border-[#C7E06A] hover:bg-white hover:text-[#10140C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/50 data-[state=open]:border-[#C7E06A] data-[state=open]:bg-[#F4FFD6] data-[state=open]:text-[#10140C]">
          <Globe className="h-3.5 w-3.5 text-[#6F7A5C] transition-colors group-hover:text-[#2F4A0D] group-data-[state=open]:text-[#2F4A0D]" />
          <span>{active.short}</span>
          <ChevronDown className="h-3 w-3 text-[#6F7A5C] transition-colors group-hover:text-[#2F4A0D] group-data-[state=open]:text-[#2F4A0D]" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[160px] rounded-2xl border border-[#E1E9D4] bg-white p-1.5 text-[#10140C] shadow-[0_24px_50px_-28px_rgba(30,42,20,0.5)]">
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onSelect={() => setLanguage(i18n, lang.code)}
            className="group flex items-center justify-between gap-2 text-sm font-medium cursor-pointer focus:bg-[#D1FE17] focus:text-[#0f140b]">
            <span className="flex items-center gap-2">
              <span className="w-7 text-[10px] font-bold text-[#626A5B] group-focus:text-[#0f140b]/70">
                {lang.short}
              </span>
              <span>{lang.label}</span>
            </span>
            {current === lang.code && (
              <Check className="w-4 h-4 text-[#2F4A0D] group-focus:text-[#0f140b]" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default LanguageSwitcher
