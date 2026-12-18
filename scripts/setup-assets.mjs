// Copies the face-detection runtime into /public so the browser never loads it from a third party.
import fs from 'node:fs'
const from = 'node_modules/@mediapipe/tasks-vision/wasm', to = 'public/mediapipe/wasm'
fs.mkdirSync(to, { recursive: true })
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) fs.copyFileSync(`${from}/${f}`, `${to}/${f}`, fs.constants.COPYFILE_FICLONE)
