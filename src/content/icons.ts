import {
  BriefcaseBusiness,
  ChevronLeft,
  ChevronUp,
  GraduationCap,
  Layers,
  LayoutGrid,
  Lock,
  Mail,
  Moon,
  Share,
  Sun,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

/** Every icon, by the name the site uses for it. They are from Lucide. To add one, choose it at lucide.dev/icons and name it here. */
export const icons = {
  back: ChevronLeft,
  dark: Moon,
  education: GraduationCap,
  email: Mail,
  light: Sun,
  lock: Lock,
  person: UserRound,
  projects: LayoutGrid,
  share: Share,
  skills: Layers,
  up: ChevronUp,
  work: BriefcaseBusiness,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof icons
