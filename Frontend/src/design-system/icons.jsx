// Qless icons: Lucide (lucide-react), the shared line icon set. Each icon is 1em, so it
// follows the font size around it, with a 2px stroke, and is hidden from screen readers
// unless it is given an aria-label. Import icons from here, never from lucide-react directly.
import { forwardRef } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Ban,
  Bell,
  BriefcaseMedical,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleCheckBig,
  CirclePlay,
  CirclePlus,
  CircleX,
  ClipboardList,
  Clock,
  Copy,
  EllipsisVertical,
  ExternalLink,
  FileText,
  Flag,
  Globe,
  House,
  IdCard,
  Info,
  Landmark,
  LayoutGrid,
  Lightbulb,
  ListOrdered,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  Minus,
  Monitor,
  Moon,
  Network,
  Pencil,
  Phone,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Scissors,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Store,
  Sun,
  Tag,
  Tags,
  TriangleAlert,
  User,
  UserPlus,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';

const icon = (Glyph) => {
  const Icon = forwardRef(({ className, ...props }, ref) => (
    <Glyph
      ref={ref}
      size="1em"
      strokeWidth={2}
      aria-hidden={props['aria-label'] ? undefined : true}
      focusable="false"
      className={className ? `qless-icon ${className}` : 'qless-icon'}
      {...props}
    />
  ));
  Icon.displayName = Glyph.displayName;
  return Icon;
};

export const ArrowLeftIcon = icon(ArrowLeft);
export const ArrowLeftRightIcon = icon(ArrowLeftRight);
export const BanIcon = icon(Ban);
export const BellIcon = icon(Bell);
export const BriefcaseMedicalIcon = icon(BriefcaseMedical);
export const CheckIcon = icon(Check);
export const ChevronDownIcon = icon(ChevronDown);
export const ChevronLeftIcon = icon(ChevronLeft);
export const ChevronRightIcon = icon(ChevronRight);
export const CircleAlertIcon = icon(CircleAlert);
export const CircleCheckIcon = icon(CircleCheck);
export const CircleCheckBigIcon = icon(CircleCheckBig);
export const CirclePlayIcon = icon(CirclePlay);
export const CirclePlusIcon = icon(CirclePlus);
export const CircleXIcon = icon(CircleX);
export const ClipboardListIcon = icon(ClipboardList);
export const ClockIcon = icon(Clock);
export const CopyIcon = icon(Copy);
export const EllipsisVerticalIcon = icon(EllipsisVertical);
export const ExternalLinkIcon = icon(ExternalLink);
export const FileTextIcon = icon(FileText);
export const FlagIcon = icon(Flag);
export const GlobeIcon = icon(Globe);
export const HouseIcon = icon(House);
export const IdCardIcon = icon(IdCard);
export const InfoIcon = icon(Info);
export const LandmarkIcon = icon(Landmark);
export const LayoutGridIcon = icon(LayoutGrid);
export const LightbulbIcon = icon(Lightbulb);
export const ListOrderedIcon = icon(ListOrdered);
export const LockIcon = icon(Lock);
export const LogInIcon = icon(LogIn);
export const LogOutIcon = icon(LogOut);
export const MailIcon = icon(Mail);
export const MapPinIcon = icon(MapPin);
export const MegaphoneIcon = icon(Megaphone);
export const MenuIcon = icon(Menu);
export const MinusIcon = icon(Minus);
export const MonitorIcon = icon(Monitor);
export const MoonIcon = icon(Moon);
export const NetworkIcon = icon(Network);
export const PencilIcon = icon(Pencil);
export const PhoneIcon = icon(Phone);
export const PlusIcon = icon(Plus);
export const PrinterIcon = icon(Printer);
export const RefreshCwIcon = icon(RefreshCw);
export const SaveIcon = icon(Save);
export const ScissorsIcon = icon(Scissors);
export const SearchIcon = icon(Search);
export const SettingsIcon = icon(Settings);
export const Share2Icon = icon(Share2);
export const ShieldCheckIcon = icon(ShieldCheck);
export const StoreIcon = icon(Store);
export const SunIcon = icon(Sun);
export const TagIcon = icon(Tag);
export const TagsIcon = icon(Tags);
export const TriangleAlertIcon = icon(TriangleAlert);
export const UserIcon = icon(User);
export const UserPlusIcon = icon(UserPlus);
export const UsersIcon = icon(Users);
export const WrenchIcon = icon(Wrench);
export const XIcon = icon(X);
export const ZapIcon = icon(Zap);
