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
          className="group inline-flex items-center gap-1 rounded-lg border border-[#DCE6CC] bg-white px-2.5 py-2 text-xs font-bold text-[#262D20] transition-colors hover:border-[#A0C213] hover:bg-[#D1FE17] hover:text-[#0f140b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/50 data-[state=open]:border-[#A0C213] data-[state=open]:bg-[#D1FE17] data-[state=open]:text-[#0f140b]">
          <Globe className="w-3.5 h-3.5 text-[#626A5B] transition-colors group-hover:text-[#0f140b] group-data-[state=open]:text-[#0f140b]" />
          <span>{active.short}</span>
          <ChevronDown className="w-3 h-3 text-[#626A5B] transition-colors group-hover:text-[#0f140b] group-data-[state=open]:text-[#0f140b]" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[160px] bg-white border border-[#DCE6CC] text-[#10140C]">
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
