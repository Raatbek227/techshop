import {
  Camera,
  Gamepad2,
  Headphones,
  Laptop,
  Monitor,
  Package,
  Plug,
  Printer,
  Refrigerator,
  Smartphone,
  Speaker,
  Tablet,
  Tv,
  Watch,
  type LucideIcon,
} from 'lucide-react';

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  smartphone: Smartphone,
  laptop: Laptop,
  tv: Tv,
  headphones: Headphones,
  watch: Watch,
  plug: Plug,
  tablet: Tablet,
  monitor: Monitor,
  camera: Camera,
  gamepad: Gamepad2,
  speaker: Speaker,
  printer: Printer,
  appliance: Refrigerator,
  other: Package,
};

export default function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = CATEGORY_ICONS[name] ?? Package;
  return <Icon className={className} strokeWidth={1.6} />;
}
