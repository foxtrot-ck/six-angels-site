import {
  Bath, CircleDashed, CircleDot, Crown, Droplet, Droplets, Eye, Feather, Flower, Flower2, Footprints, Gem, Hand, HandGrab, HandHeart, Heart, HeartHandshake,
  Infinity as InfinityIcon, Layers, LayoutGrid, Link as LinkIcon, Lock, MessageCircle, Music, PartyPopper, Repeat, Scissors, Shapes, ShieldCheck, Shirt, Smile,
  Sparkles, Star, Stethoscope, Trees, Users, UsersRound, Waves, type LucideIcon,
} from 'lucide-react';

/** every lucide icon name the service lexicon uses (tests/lexicon.test.ts checks the list is complete) */
export const SERVICE_ICONS: Readonly<Record<string, LucideIcon>> = {
  bath: Bath,
  'circle-dashed': CircleDashed,
  'circle-dot': CircleDot,
  crown: Crown,
  droplet: Droplet,
  droplets: Droplets,
  eye: Eye,
  feather: Feather,
  flower: Flower,
  'flower-2': Flower2,
  footprints: Footprints,
  gem: Gem,
  hand: Hand,
  'hand-grab': HandGrab,
  'hand-heart': HandHeart,
  heart: Heart,
  'heart-handshake': HeartHandshake,
  infinity: InfinityIcon,
  layers: Layers,
  'layout-grid': LayoutGrid,
  link: LinkIcon,
  lock: Lock,
  'message-circle': MessageCircle,
  music: Music,
  'party-popper': PartyPopper,
  repeat: Repeat,
  scissors: Scissors,
  shapes: Shapes,
  'shield-check': ShieldCheck,
  shirt: Shirt,
  smile: Smile,
  sparkles: Sparkles,
  star: Star,
  stethoscope: Stethoscope,
  trees: Trees,
  users: Users,
  'users-round': UsersRound,
  waves: Waves,
};

interface ServiceIconProps {
  /** lucide icon name from the lexicon; custom services have none */
  name?: string;
  className?: string;
}

export function ServiceIcon({ name, className }: ServiceIconProps) {
  const Icon = (name && SERVICE_ICONS[name]) || CircleDashed;
  return <Icon className={className} aria-hidden />;
}
