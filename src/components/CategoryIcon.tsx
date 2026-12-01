import { Leaf, HeartPulse, Droplets, Baby, Sun, Pill, Bone, ShieldCheck, Zap, Eye, Brain, Plus, Gauge, Dumbbell } from "lucide-react"
export const categoryIcons = {
  leaf: Leaf,
  heart: HeartPulse,
  beauty: Droplets,
  baby: Baby,
  sun: Sun,
  pill: Pill,
  bone: Bone,
  shield: ShieldCheck,
  energy: Zap,
  eye: Eye,
  brain: Brain,
  droplet: Droplets,
  plus: Plus,
  gauge: Gauge,
  sport: Dumbbell,
}
export function CategoryIcon({ icon }: { icon: string }) {
  const Icon = categoryIcons[(icon as keyof typeof categoryIcons)] || Leaf
  return <Icon size={22} strokeWidth={1.5} className="text-brand-strong" />
}
