import * as L from 'lucide-react'
// Icons an admin can choose for categories and subjects.
export const ICONS = {
  'landmark': L.Landmark, 'file-check': L.FileCheck, 'building-2': L.Building2, 'train-front': L.TrainFront, 'scroll-text': L.ScrollText, 'shield': L.Shield, 'badge-check': L.BadgeCheck, 'graduation-cap': L.GraduationCap,
  'school': L.School, 'pencil-ruler': L.PencilRuler, 'book-open-check': L.BookOpenCheck, 'book-open': L.BookOpen, 'flask-conical': L.FlaskConical, 'calculator': L.Calculator, 'target': L.Target, 'cog': L.Cog, 'stethoscope': L.Stethoscope,
  'chart-no-axes-combined': L.ChartNoAxesCombined, 'scale': L.Scale, 'code': L.Code, 'globe': L.Globe, 'square-code': L.SquareCode, 'brain-circuit': L.BrainCircuit, 'smartphone': L.Smartphone, 'cloud-cog': L.CloudCog, 'shield-check': L.ShieldCheck,
  'database': L.Database, 'chart-spline': L.ChartSpline, 'chart-column': L.ChartColumn, 'bot': L.Bot, 'table-2': L.Table2, 'briefcase-business': L.BriefcaseBusiness, 'receipt-indian-rupee': L.ReceiptIndianRupee, 'piggy-bank': L.PiggyBank,
  'users-round': L.UsersRound, 'rocket': L.Rocket, 'palette': L.Palette, 'pen-tool': L.PenTool, 'clapperboard': L.Clapperboard, 'megaphone': L.Megaphone, 'languages': L.Languages, 'mic': L.Mic, 'message-circle': L.MessageCircle, 'file-user': L.FileUser,
  'wrench': L.Wrench, 'plug-zap': L.PlugZap, 'hammer': L.Hammer, 'sprout': L.Sprout, 'heart-pulse': L.HeartPulse, 'music': L.Music, 'camera': L.Camera, 'car': L.Car, 'plane': L.Plane,
}
export function Icon({ name, ...p }) { const C = ICONS[name] || L.BookOpen; return <C aria-hidden="true" {...p} /> }
