// One icon language for the whole site: simple line icons with a constant thin stroke.
import { Atom, BadgeCheck, Binary, BookOpenText, Braces, Bug, ChartCandlestick, ChartColumn, ChartPie, ChartSpline, Camera, ClipboardCheck, Clapperboard, Cloud, Code, Coffee, Container, Cpu, Database, Dna, FileCode2, FlaskConical, Infinity as Loop, KanbanSquare, Layers, LockKeyhole, Microscope, Monitor, MousePointerClick, Network, PanelsTopLeft, Plane, Presentation, Search, Server, ShieldCheck, Sigma, Smartphone, SquareTerminal, Sun, Table2, Terminal, TrendingUp } from 'lucide-react'
import { Icon } from './icons'
// A course can be more specific than its subcategory: the first rule that matches its title wins.
const RULES = [[/javascript/i, Braces], [/\bjava\b/i, Coffee], [/python for data/i, ChartSpline], [/python/i, SquareTerminal], [/c\+\+/i, Binary], [/php/i, FileCode2], [/sql/i, Database], [/linux/i, Terminal], [/react/i, Atom], [/node|back-end/i, Server], [/wordpress/i, PanelsTopLeft], [/html|web development/i, Code], [/testing/i, Bug], [/docker/i, Container], [/aws/i, Cloud], [/devops/i, Loop],
  [/hacking/i, ShieldCheck], [/cyber/i, LockKeyhole], [/flutter/i, Layers], [/android|mobile/i, Smartphone], [/gate comp|core cs/i, Cpu], [/algorithm/i, Network], [/physics|jee/i, Atom], [/biology/i, Dna], [/chemistry/i, FlaskConical], [/maths|aptitude/i, Sigma], [/science/i, Microscope], [/video/i, Clapperboard], [/photo/i, Camera], [/\bseo\b/i, Search], [/\bads\b/i, MousePointerClick],
  [/power bi/i, ChartPie], [/data analyst/i, ChartColumn], [/excel/i, Table2], [/basic computer/i, Monitor], [/project management/i, KanbanSquare], [/stock/i, ChartCandlestick], [/econom/i, TrendingUp], [/grammar/i, BookOpenText], [/revision/i, ClipboardCheck], [/speaking/i, Presentation], [/afcat/i, Plane], [/police|agniveer/i, BadgeCheck], [/solar/i, Sun]]
export function Art({ name, title = '', size = 72, stroke = 1.5, ...p }) {
  const C = title && RULES.find(([re]) => re.test(title))?.[1]
  return C ? <C size={size} strokeWidth={stroke} absoluteStrokeWidth aria-hidden="true" {...p} /> : <Icon name={name} size={size} strokeWidth={stroke} absoluteStrokeWidth {...p} />
}
