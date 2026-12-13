import {
  Activity,
  Ambulance,
  Award,
  Baby,
  Bone,
  Brain,
  Clock,
  Eye,
  HeartPulse,
  Microscope,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Syringe,
  UserCheck,
} from "lucide-react";

const ICON_MAP = {
  HeartPulse,
  Baby,
  Bone,
  Stethoscope,
  Sparkles,
  Microscope,
  Award,
  Ambulance,
  ShieldCheck,
  Activity,
  Brain,
  Eye,
  Syringe,
  Clock,
  UserCheck,
} as const;

export const AVAILABLE_ICON_NAMES = Object.keys(ICON_MAP);

export function MedicalIcon({
  name,
  className = "h-6 w-6",
}: {
  name: string;
  className?: string;
}) {
  const IconComponent =
    ICON_MAP[name as keyof typeof ICON_MAP] || Stethoscope;
  return <IconComponent className={className} aria-hidden="true" />;
}

