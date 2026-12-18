// The top level of the catalogue: goal > category > subcategory > course. Topics cut across all of them.
export const GOALS = [
  { key: 'study', name: 'Study and exams', text: 'School classes, entrance tests and government jobs.' },
  { key: 'skills', name: 'Tech and creative skills', text: 'Code, design, data and AI for real projects.' },
  { key: 'life', name: 'Career and daily life', text: 'Languages, business, trades and wellbeing.' },
]
// Anything without a known goal goes last, so it never disappears from the site.
export const byGoal = list => {
  const known = new Set(GOALS.map(g => g.key)), rest = list.filter(x => !known.has(x.goal))
  return [...GOALS.map(g => ({ ...g, items: list.filter(x => x.goal === g.key) })), { key: 'more', name: 'More', text: '', items: rest }].filter(g => g.items.length)
}
