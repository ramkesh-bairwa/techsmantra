import { GOALS } from './goals'
const slug = { name: 'slug', label: 'Web address', help: 'Leave empty to make it from the name. Changing it breaks old links.' }, sort = { name: 'sort', label: 'Order', type: 'number', value: 0, help: 'Smaller numbers come first.' }, active = { name: 'is_active', label: 'Show on the site', type: 'checkbox', value: 1 }, name = { name: 'name', label: 'Name', required: true }, description = { name: 'description', label: 'Description', type: 'textarea', rows: 3, help: 'Also used by search engines.' }
const goal = { name: 'goal', label: 'Goal', type: 'select', options: GOALS.map(g => [g.key, g.name]), help: 'The group it appears under on the site.' }
export const categoryFields = [name, slug, { name: 'color', label: 'Colour', type: 'color', help: 'Course covers use a deep tone of this colour.' }, { name: 'icon', label: 'Icon', type: 'icon' }, goal, description, sort, active]
export const topicFields = [name, slug, { name: 'icon', label: 'Icon', type: 'icon' }, goal, description, sort, active]
export const subFields = cats => [{ name: 'category_id', label: 'Category', type: 'select', options: cats.map(c => [c.id, c.name]) }, name, slug, { name: 'icon', label: 'Icon', type: 'icon' }, description, sort, active]
export const typeFields = [name, slug, description, sort, active]
export const courseFields = (subs, types) => [
  { name: 'title', label: 'Title', required: true, full: true }, { name: 'tagline', label: 'One-line summary', full: true, help: 'Shown on cards and in search results.' },
  { name: 'subcategory_id', label: 'Subcategory', type: 'select', options: subs.map(s => [s.id, `${s.cat}: ${s.name}`]) }, { name: 'type_id', label: 'Course type', type: 'select', options: types.map(t => [t.id, t.name]) },
  { name: 'level', label: 'Level', type: 'select', options: ['Beginner', 'Intermediate', 'Advanced'].map(x => [x, x]) }, { name: 'language', label: 'Language', value: 'English', required: true },
  { name: 'price', label: 'Price (₹)', type: 'number', min: 1, required: true, help: 'All courses are paid.' }, { name: 'mrp', label: 'Earlier price (₹)', type: 'number', min: 1, help: 'Optional. Use only a price you really charged before.' },
  { name: 'description', label: 'About this course', type: 'textarea', rows: 7 }, { name: 'outcomes', label: 'What learners will learn', type: 'textarea', rows: 5, help: 'One point per line.' }, { name: 'requirements', label: 'Before you start', full: true },
  { name: 'thumbnail', label: 'Cover image', type: 'file', accept: 'image/png,image/jpeg,image/webp', help: 'Optional. Without one, a cover is drawn. Best size 1280 × 720.' }, slug,
  { type: 'heading', label: 'Final test' }, { name: 'test_questions', label: 'Questions in a test', type: 'number', min: 1, value: 15, required: true, help: 'Picked at random from the question bank.' }, { name: 'test_minutes', label: 'Minutes', type: 'number', min: 1, value: 20, required: true },
  { name: 'pass_percent', label: 'Pass mark (%)', type: 'number', min: 1, max: 100, value: 50, required: true }, { name: 'negative_mark', label: 'Marks cut for a wrong answer', type: 'number', step: '0.01', min: 0, max: 1, value: 0.25, required: true }, { name: 'max_attempts', label: 'Attempts allowed', type: 'number', min: 1, max: 50, value: 3, required: true },
  { type: 'heading', label: 'Visibility' }, { name: 'status', label: 'Status', type: 'select', options: [['draft', 'Draft, hidden from learners'], ['published', 'Published']] }, { name: 'is_featured', label: 'Feature on the home page', type: 'checkbox' },
]
export const moduleFields = topics => [{ name: 'title', label: 'Module title', required: true, full: true }, { name: 'topic_id', label: 'Topic', type: 'select', options: [['', 'No topic'], ...topics.map(t => [t.id, t.name])], help: 'Learners find the course under this topic.' }, sort]
export const lessonFields = [
  { name: 'title', label: 'Lesson title', required: true, full: true }, { name: 'body', label: 'Lesson text', type: 'textarea', rows: 16, mono: true, help: '## heading, - bullet, > key point, **bold**, `code`, ``` for a code block, [text](https://link)' },
  { name: 'video_url', label: 'Video link', full: true, help: 'Optional. A YouTube, Vimeo or direct https MP4 link. Use videos you own or have permission to use.' }, { name: 'pdf_file', label: 'Extra PDF', type: 'file', accept: 'application/pdf', full: true }, { name: 'minutes', label: 'Minutes', type: 'number', min: 1, value: 5, required: true }, sort, { name: 'is_preview', label: 'Free preview lesson', type: 'checkbox' },
]
export const questionFields = [
  { name: 'section', label: 'Section', required: true, help: 'Questions with the same section stay together.' }, { name: 'level', label: 'Difficulty', type: 'select', options: ['Easy', 'Medium', 'Hard'].map(x => [x, x]) }, { name: 'question', label: 'Question', type: 'textarea', rows: 3, required: true },
  ...['a', 'b', 'c', 'd'].map(k => ({ name: 'opt_' + k, label: 'Option ' + k.toUpperCase(), required: true })), { name: 'correct', label: 'Correct option', type: 'select', options: ['a', 'b', 'c', 'd'].map(k => [k, k.toUpperCase()]) }, { name: 'explanation', label: 'Explanation', type: 'textarea', rows: 3 },
]
