import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Calendar,
  CalendarDays,
  CalendarPlus,
  CalendarX2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Church,
  CircleCheck,
  CircleDot,
  Copy,
  Clock,
  CornerDownRight,
  Cross,
  Crown,
  Droplet,
  ExternalLink,
  FileDown,
  FileText,
  Flag,
  Flame,
  HandHeart,
  Hash,
  Heart,
  HeartHandshake,
  House,
  Images,
  Info,
  KeyRound,
  List,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  MessageCircle,
  Package,
  Navigation,
  Phone,
  Play,
  Plus,
  Printer,
  Repeat,
  ScanLine,
  Send,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Ticket,
  Users,
  Waves,
  X,
  type LucideIcon,
} from 'lucide-react'

/**
 * The site's icon set (Lucide, 1.75 stroke, currentColor). Names are Lucide's own
 * kebab-case names — the same ones editors type in the CMS — plus a few legacy keys.
 */
const icons = {
  arrow: ArrowRight,
  'arrow-right': ArrowRight,
  'arrow-left': ArrowLeft,
  'arrow-up': ArrowUp,
  arrowLeft: ArrowLeft,
  book: BookOpen,
  'book-open': BookOpen,
  calendar: Calendar,
  'calendar-days': CalendarDays,
  'calendar-plus': CalendarPlus,
  'calendar-x-2': CalendarX2,
  check: Check,
  'chevron-down': ChevronDown,
  chevronDown: ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  church: Church,
  'circle-check': CircleCheck,
  'circle-dot': CircleDot,
  clock: Clock,
  close: X,
  copy: Copy,
  'corner-down-right': CornerDownRight,
  cross: Cross,
  crown: Crown,
  droplet: Droplet,
  external: ExternalLink,
  'external-link': ExternalLink,
  'file-down': FileDown,
  'file-text': FileText,
  flag: Flag,
  flame: Flame,
  'hand-heart': HandHeart,
  hash: Hash,
  heart: Heart,
  'heart-handshake': HeartHandshake,
  house: House,
  images: Images,
  info: Info,
  'key-round': KeyRound,
  list: List,
  location: MapPin,
  mail: Mail,
  'map-pin': MapPin,
  megaphone: Megaphone,
  menu: Menu,
  'message-circle': MessageCircle,
  navigation: Navigation,
  package: Package,
  phone: Phone,
  play: Play,
  plus: Plus,
  printer: Printer,
  repeat: Repeat,
  'scan-line': ScanLine,
  send: Send,
  'share-2': Share2,
  'shield-check': ShieldCheck,
  'sliders-horizontal': SlidersHorizontal,
  smartphone: Smartphone,
  sparkles: Sparkles,
  ticket: Ticket,
  users: Users,
  waves: Waves,
  x: X,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof icons

/** Portuguese keywords editors may type in the CMS instead of an icon name. */
const aliases: Record<string, IconName> = {
  batismo: 'droplet',
  catequese: 'book-open',
  crisma: 'flame',
  eucaristia: 'flame',
  mapa: 'map-pin',
  matrimonio: 'heart-handshake',
  matrimônio: 'heart-handshake',
  missas: 'clock',
  pastorais: 'users',
  secretaria: 'phone',
  whatsapp: 'message-circle',
}

/** Resolves a free-text icon name from the CMS, falling back when it isn't known. */
export function resolveIcon(name: string | null | undefined, fallback: IconName): IconName {
  const key = name?.trim().toLowerCase()
  if (!key) return fallback
  if (key in icons) return key as IconName
  return aliases[key] ?? fallback
}

type IconProps = {
  name: IconName
  className?: string
}

export function Icon({ name, className }: IconProps) {
  const Component = icons[name]

  return (
    <Component
      aria-hidden="true"
      className={className ? `icon ${className}` : 'icon'}
      focusable="false"
      strokeWidth={1.75}
    />
  )
}
