// Runs entirely in the browser. Frames are read from the camera, checked and dropped: nothing is uploaded.
const AWAY_MS = 1500
export class FaceWatch {
  constructor(onState) { this.onState = onState; this.base = { yaw: 0, pitch: 0 }; this.bad = null; this.last = null }
  async start(video) {
    const { FilesetResolver, FaceLandmarker } = await import('@mediapipe/tasks-vision')
    const files = await FilesetResolver.forVisionTasks('/mediapipe/wasm')
    const make = delegate => FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: '/mediapipe/face_landmarker.task', delegate }, runningMode: 'VIDEO', numFaces: 2, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true })
    this.lm = await make('GPU').catch(() => make('CPU'))
    if (this.closed) return this.lm.close()
    this.timer = setInterval(() => this.tick(video), 250)
  }
  tick(video) {
    if (video.readyState < 2 || document.hidden) return
    let r; try { r = this.lm.detectForVideo(video, performance.now()) } catch { return }
    let kind = null
    if (!r.faceLandmarks.length) kind = 'no_face'
    else if (r.faceLandmarks.length > 1) kind = 'many_faces'
    else {
      const m = r.facialTransformationMatrixes[0].data, deg = 180 / Math.PI
      this.pose = { yaw: Math.atan2(m[8], m[10]) * deg, pitch: Math.asin(Math.max(-1, Math.min(1, -m[9]))) * deg }
      const b = Object.fromEntries(r.faceBlendshapes[0].categories.map(c => [c.categoryName, c.score]))
      const side = Math.max((b.eyeLookOutLeft + b.eyeLookInRight) / 2, (b.eyeLookInLeft + b.eyeLookOutRight) / 2)
      if (Math.abs(this.pose.yaw - this.base.yaw) > 24 || Math.abs(this.pose.pitch - this.base.pitch) > 22 || side > .62) kind = 'looked_away'
    }
    const now = performance.now()
    if (kind !== this.last) { this.last = kind; this.bad = kind ? now : null }
    // A short glance is fine. Only a state that lasts is reported.
    this.onState(kind, !!kind && now - this.bad > AWAY_MS)
  }
  // Remembers how this person sits, so a camera placed to one side does not cause false warnings.
  calibrate() { if (this.pose) this.base = { yaw: Math.max(-20, Math.min(20, this.pose.yaw)), pitch: Math.max(-20, Math.min(20, this.pose.pitch)) }; this.rest() }
  rest() { this.last = null; this.bad = null }
  stop() { this.closed = true; clearInterval(this.timer); try { this.lm?.close() } catch {} }
}
