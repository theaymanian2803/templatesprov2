import type { ComponentType } from 'react'
import {
  Armchair as PhArmchair,
  ArrowCounterClockwise as PhArrowCounterClockwise,
  ArrowDown as PhArrowDown,
  ArrowLeft as PhArrowLeft,
  ArrowRight as PhArrowRight,
  ArrowSquareOut as PhArrowSquareOut,
  ArrowUp as PhArrowUp,
  ArrowUpRight as PhArrowUpRight,
  ArrowsClockwise as PhArrowsClockwise,
  ArrowsDownUp as PhArrowsDownUp,
  Bell as PhBell,
  BookOpen as PhBookOpen,
  Books as PhBooks,
  Browsers as PhBrowsers,
  Buildings as PhBuildings,
  CaretDown as PhCaretDown,
  CaretLeft as PhCaretLeft,
  CaretRight as PhCaretRight,
  CaretUp as PhCaretUp,
  Certificate as PhCertificate,
  Chat as PhChat,
  ChatCircle as PhChatCircle,
  Check as PhCheck,
  CheckCircle as PhCheckCircle,
  Circle as PhCircle,
  CircleNotch as PhCircleNotch,
  Clock as PhClock,
  Cloud as PhCloud,
  CloudArrowUp as PhCloudArrowUp,
  Code as PhCode,
  CodeBlock as PhCodeBlock,
  Cookie as PhCookie,
  Copy as PhCopy,
  CornersOut as PhCornersOut,
  CreditCard as PhCreditCard,
  Crown as PhCrown,
  CurrencyDollar as PhCurrencyDollar,
  Desktop as PhDesktop,
  DeviceMobile as PhDeviceMobile,
  Devices as PhDevices,
  DotsThree as PhDotsThree,
  DownloadSimple as PhDownloadSimple,
  Envelope as PhEnvelope,
  EnvelopeOpen as PhEnvelopeOpen,
  Eye as PhEye,
  EyeSlash as PhEyeSlash,
  FacebookLogo as PhFacebookLogo,
  FileArchive as PhFileArchive,
  FileText as PhFileText,
  FloppyDisk as PhFloppyDisk,
  Flower as PhFlower,
  Funnel as PhFunnel,
  Gear as PhGear,
  GithubLogo as PhGithubLogo,
  Globe as PhGlobe,
  GridFour as PhGridFour,
  HardDrives as PhHardDrives,
  Headphones as PhHeadphones,
  Heart as PhHeart,
  House as PhHouse,
  InstagramLogo as PhInstagramLogo,
  Key as PhKey,
  Layout as PhLayout,
  Lightning as PhLightning,
  LinkedinLogo as PhLinkedinLogo,
  List as PhList,
  ListNumbers as PhListNumbers,
  Lock as PhLock,
  MagnifyingGlass as PhMagnifyingGlass,
  MapPin as PhMapPin,
  Medal as PhMedal,
  Package as PhPackage,
  Palette as PhPalette,
  PaperPlaneRight as PhPaperPlaneRight,
  PawPrint as PhPawPrint,
  PencilSimple as PhPencilSimple,
  Phone as PhPhone,
  Play as PhPlay,
  PlayCircle as PhPlayCircle,
  Plus as PhPlus,
  Question as PhQuestion,
  Quotes as PhQuotes,
  Robot as PhRobot,
  Rocket as PhRocket,
  Scroll as PhScroll,
  SealCheck as PhSealCheck,
  ShareNetwork as PhShareNetwork,
  Shield as PhShield,
  ShieldCheck as PhShieldCheck,
  ShieldWarning as PhShieldWarning,
  ShoppingBag as PhShoppingBag,
  ShoppingCart as PhShoppingCart,
  SidebarSimple as PhSidebarSimple,
  SignOut as PhSignOut,
  SlidersHorizontal as PhSlidersHorizontal,
  Sparkle as PhSparkle,
  SquaresFour as PhSquaresFour,
  Stack as PhStack,
  Star as PhStar,
  Tag as PhTag,
  Target as PhTarget,
  Terminal as PhTerminal,
  TShirt as PhTShirt,
  Trash as PhTrash,
  Tray as PhTray,
  TwitterLogo as PhTwitterLogo,
  UploadSimple as PhUploadSimple,
  User as PhUser,
  Users as PhUsers,
  Warning as PhWarning,
  X as PhX,
  XCircle as PhXCircle,
  YoutubeLogo as PhYoutubeLogo,
} from '@phosphor-icons/react'
import type { IconProps } from '@phosphor-icons/react'

type PhosphorIcon = ComponentType<IconProps>

/**
 * The site's icon set.
 *
 * Every icon is Phosphor drawn two-tone - an outline plus a soft fill - so it
 * reads as a shape with depth instead of a thin stroke. The exported names are
 * the ones call sites already import; a call site can still ask for another
 * weight, e.g. `weight="fill"` on an earned star.
 */
const withDuotone = (Base: PhosphorIcon): ComponentType<IconProps> => {
  const Wrapped = (props: IconProps) => <Base weight="duotone" {...props} />
  Wrapped.displayName = Base.displayName ?? 'Icon'
  return Wrapped
}

export const AlertTriangle = withDuotone(PhWarning)
export const ArrowDown = withDuotone(PhArrowDown)
export const Armchair = withDuotone(PhArmchair)
export const ArrowLeft = withDuotone(PhArrowLeft)
export const ArrowRight = withDuotone(PhArrowRight)
export const ArrowUp = withDuotone(PhArrowUp)
export const ArrowUpDown = withDuotone(PhArrowsDownUp)
export const ArrowUpRight = withDuotone(PhArrowUpRight)
export const Award = withDuotone(PhMedal)
export const BadgeCheck = withDuotone(PhSealCheck)
export const Bell = withDuotone(PhBell)
export const BookOpen = withDuotone(PhBookOpen)
export const Bot = withDuotone(PhRobot)
export const Building2 = withDuotone(PhBuildings)
export const Check = withDuotone(PhCheck)
export const CheckCircle = withDuotone(PhCheckCircle)
export const CheckCircle2 = withDuotone(PhCheckCircle)
export const ChevronDown = withDuotone(PhCaretDown)
export const ChevronLeft = withDuotone(PhCaretLeft)
export const ChevronRight = withDuotone(PhCaretRight)
export const ChevronUp = withDuotone(PhCaretUp)
export const Circle = withDuotone(PhCircle)
export const Clock = withDuotone(PhClock)
export const Cloud = withDuotone(PhCloud)
export const Code = withDuotone(PhCode)
export const Code2 = withDuotone(PhCodeBlock)
export const Cookie = withDuotone(PhCookie)
export const Copy = withDuotone(PhCopy)
export const CreditCard = withDuotone(PhCreditCard)
export const Crown = withDuotone(PhCrown)
export const DollarSign = withDuotone(PhCurrencyDollar)
export const Download = withDuotone(PhDownloadSimple)
export const Edit = withDuotone(PhPencilSimple)
export const ExternalLink = withDuotone(PhArrowSquareOut)
export const Eye = withDuotone(PhEye)
export const EyeOff = withDuotone(PhEyeSlash)
export const Facebook = withDuotone(PhFacebookLogo)
export const FileArchive = withDuotone(PhFileArchive)
export const FileBarChart = withDuotone(PhScroll)
export const FileCheck = withDuotone(PhCertificate)
export const FileQuestion = withDuotone(PhQuestion)
export const FileText = withDuotone(PhFileText)
export const Filter = withDuotone(PhFunnel)
export const Flower = withDuotone(PhFlower)
export const Github = withDuotone(PhGithubLogo)
export const Globe = withDuotone(PhGlobe)
export const Headphones = withDuotone(PhHeadphones)
export const Heart = withDuotone(PhHeart)
export const HelpCircle = withDuotone(PhQuestion)
export const Home = withDuotone(PhHouse)
export const Inbox = withDuotone(PhTray)
export const Instagram = withDuotone(PhInstagramLogo)
export const KeyRound = withDuotone(PhKey)
export const Layers = withDuotone(PhStack)
export const LayoutDashboard = withDuotone(PhSquaresFour)
export const LayoutGrid = withDuotone(PhGridFour)
export const LayoutTemplate = withDuotone(PhLayout)
export const Library = withDuotone(PhBooks)
export const Linkedin = withDuotone(PhLinkedinLogo)
export const List = withDuotone(PhList)
export const ListOrdered = withDuotone(PhListNumbers)
export const Loader2 = withDuotone(PhCircleNotch)
export const Lock = withDuotone(PhLock)
export const LogOut = withDuotone(PhSignOut)
export const Mail = withDuotone(PhEnvelope)
export const MailOpen = withDuotone(PhEnvelopeOpen)
export const MapPin = withDuotone(PhMapPin)
export const Maximize2 = withDuotone(PhCornersOut)
export const Menu = withDuotone(PhList)
export const MessageCircle = withDuotone(PhChatCircle)
export const MessageSquare = withDuotone(PhChat)
export const Monitor = withDuotone(PhDesktop)
export const MonitorSmartphone = withDuotone(PhDevices)
export const MoreHorizontal = withDuotone(PhDotsThree)
export const Package = withDuotone(PhPackage)
export const PawPrint = withDuotone(PhPawPrint)
export const Palette = withDuotone(PhPalette)
export const PanelLeft = withDuotone(PhSidebarSimple)
export const PanelsTopLeft = withDuotone(PhBrowsers)
export const Pencil = withDuotone(PhPencilSimple)
export const Phone = withDuotone(PhPhone)
export const Play = withDuotone(PhPlay)
export const PlayCircle = withDuotone(PhPlayCircle)
export const Plus = withDuotone(PhPlus)
export const Quote = withDuotone(PhQuotes)
export const RefreshCw = withDuotone(PhArrowsClockwise)
export const Rocket = withDuotone(PhRocket)
export const RotateCcw = withDuotone(PhArrowCounterClockwise)
export const Save = withDuotone(PhFloppyDisk)
export const Search = withDuotone(PhMagnifyingGlass)
export const Send = withDuotone(PhPaperPlaneRight)
export const Server = withDuotone(PhHardDrives)
export const Settings = withDuotone(PhGear)
export const Share2 = withDuotone(PhShareNetwork)
export const Shield = withDuotone(PhShield)
export const ShieldAlert = withDuotone(PhShieldWarning)
export const ShieldCheck = withDuotone(PhShieldCheck)
export const ShoppingBag = withDuotone(PhShoppingBag)
export const ShoppingCart = withDuotone(PhShoppingCart)
export const SlidersHorizontal = withDuotone(PhSlidersHorizontal)
export const Smartphone = withDuotone(PhDeviceMobile)
export const Sparkles = withDuotone(PhSparkle)
export const Star = withDuotone(PhStar)
export const Tag = withDuotone(PhTag)
export const Target = withDuotone(PhTarget)
export const Terminal = withDuotone(PhTerminal)
export const Trash2 = withDuotone(PhTrash)
export const TShirt = withDuotone(PhTShirt)
export const Twitter = withDuotone(PhTwitterLogo)
export const Upload = withDuotone(PhUploadSimple)
export const UploadCloud = withDuotone(PhCloudArrowUp)
export const User = withDuotone(PhUser)
export const Users = withDuotone(PhUsers)
export const X = withDuotone(PhX)
export const XCircle = withDuotone(PhXCircle)
export const Youtube = withDuotone(PhYoutubeLogo)
export const Zap = withDuotone(PhLightning)
