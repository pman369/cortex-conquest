import {
  Award,
  Brain,
  Compass,
  Eye,
  Layers,
  Puzzle,
  Rocket,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  brain: Brain,
  zap: Zap,
  eye: Eye,
  compass: Compass,
  puzzle: Puzzle,
  rocket: Rocket,
  layers: Layers,
  award: Award,
};

interface AchievementIconProps {
  name: string;
  className?: string;
}

export function AchievementIcon({ name, className }: AchievementIconProps) {
  const Icon = ICONS[name] ?? Award;
  return <Icon className={className} />;
}