/**
 * ExerciseIllustration — a lightweight SVG human figure showing the pose for a
 * given exercise. Drawn with a simple articulated skeleton (bones + joints) so
 * it stays clean, offline and consistent with the app's aesthetic.
 *
 * Usage: <ExerciseIllustration exercise="squat" pose="down" />
 *          exercise: squat | pushup | jumpingjack | plank | lunge | ...
 *          pose:     any of the configured poses for that exercise (optional)
 *          size:     rendered box size (optional, default fills container)
 */

// Normalised figure: coordinates in a 0..1 space mapped onto the SVG viewBox
// (x grows to the right; y grows DOWN like screen/pixel coords).
const FIGURE = {
  // Head
  head: { x: 0.5, y: 0.12, r: 0.07 },
  // Spine
  neck: { x: 0.5, y: 0.19 },
  hip: { x: 0.5, y: 0.5 },
  // Right arm (viewer's left)
  rShoulder: { x: 0.5, y: 0.2 },
  rElbow: { x: 0.5, y: 0.2 },
  rWrist: { x: 0.5, y: 0.2 },
  // Left arm
  lShoulder: { x: 0.5, y: 0.2 },
  lElbow: { x: 0.5, y: 0.2 },
  lWrist: { x: 0.5, y: 0.2 },
  // Right leg
  rKnee: { x: 0.5, y: 0.72 },
  rAnkle: { x: 0.5, y: 0.94 },
  // Left leg
  lKnee: { x: 0.5, y: 0.72 },
  lAnkle: { x: 0.5, y: 0.94 },
}

// Poses modify specific joints of the base FIGURE.
const POSES = {
  squat: {
    up: [
      ['lShoulder', 0.36, 0.2],
      ['rShoulder', 0.64, 0.2],
      ['lElbow', 0.32, 0.3],
      ['rElbow', 0.68, 0.3],
      ['lWrist', 0.3, 0.42],
      ['rWrist', 0.7, 0.42],
      ['lKnee', 0.44, 0.72],
      ['rKnee', 0.56, 0.72],
      ['lAnkle', 0.4, 0.94],
      ['rAnkle', 0.6, 0.94],
    ],
    down: [
      ['lShoulder', 0.36, 0.28],
      ['rShoulder', 0.64, 0.28],
      ['lElbow', 0.3, 0.38],
      ['rElbow', 0.7, 0.38],
      ['lWrist', 0.34, 0.5],
      ['rWrist', 0.66, 0.5],
      ['hip', 0.46, 0.56],
      ['lKnee', 0.62, 0.74],
      ['rKnee', 0.68, 0.74],
      ['lAnkle', 0.38, 0.9],
      ['rAnkle', 0.56, 0.9],
    ],
  },
  pushup: {
    up: [
      ['lShoulder', 0.3, 0.34],
      ['rShoulder', 0.7, 0.34],
      ['lElbow', 0.27, 0.46],
      ['rElbow', 0.73, 0.46],
      ['lWrist', 0.26, 0.6],
      ['rWrist', 0.74, 0.6],
      ['hip', 0.5, 0.56],
      ['lKnee', 0.44, 0.76],
      ['rKnee', 0.56, 0.76],
      ['lAnkle', 0.5, 0.96],
      ['rAnkle', 0.5, 0.96],
    ],
    down: [
      ['lShoulder', 0.3, 0.46],
      ['rShoulder', 0.7, 0.46],
      ['lElbow', 0.24, 0.56],
      ['rElbow', 0.76, 0.56],
      ['lWrist', 0.24, 0.6],
      ['rWrist', 0.76, 0.6],
      ['hip', 0.5, 0.66],
      ['lKnee', 0.44, 0.84],
      ['rKnee', 0.56, 0.84],
      ['lAnkle', 0.5, 0.96],
      ['rAnkle', 0.5, 0.96],
    ],
  },
  jumpingjack: {
    up: [
      ['lShoulder', 0.44, 0.2],
      ['rShoulder', 0.56, 0.2],
      ['lElbow', 0.38, 0.06],
      ['rElbow', 0.62, 0.06],
      ['lWrist', 0.32, -0.06],
      ['rWrist', 0.68, -0.06],
      ['lKnee', 0.44, 0.76],
      ['rKnee', 0.56, 0.76],
      ['lAnkle', 0.34, 0.94],
      ['rAnkle', 0.66, 0.94],
    ],
    down: [
      ['lShoulder', 0.46, 0.2],
      ['rShoulder', 0.54, 0.2],
      ['lElbow', 0.44, 0.36],
      ['rElbow', 0.56, 0.36],
      ['lWrist', 0.43, 0.52],
      ['rWrist', 0.57, 0.52],
      ['lKnee', 0.47, 0.72],
      ['rKnee', 0.53, 0.72],
      ['lAnkle', 0.46, 0.94],
      ['rAnkle', 0.54, 0.94],
    ],
  },
  plank: {
    main: [
      ['lShoulder', 0.3, 0.28],
      ['rShoulder', 0.7, 0.28],
      ['lElbow', 0.26, 0.42],
      ['rElbow', 0.74, 0.42],
      ['lWrist', 0.26, 0.56],
      ['rWrist', 0.74, 0.56],
      ['hip', 0.5, 0.52],
      ['lKnee', 0.46, 0.74],
      ['rKnee', 0.54, 0.74],
      ['lAnkle', 0.5, 0.96],
      ['rAnkle', 0.5, 0.96],
    ],
  },
  lunge: {
    main: [
      ['lShoulder', 0.42, 0.22],
      ['rShoulder', 0.58, 0.22],
      ['lElbow', 0.36, 0.32],
      ['rElbow', 0.64, 0.32],
      ['lWrist', 0.32, 0.44],
      ['rWrist', 0.68, 0.44],
      ['hip', 0.52, 0.52],
      ['lKnee', 0.66, 0.6],
      ['rKnee', 0.4, 0.68],
      ['lAnkle', 0.7, 0.9],
      ['rAnkle', 0.36, 0.94],
    ],
  },
  burpee: {
    main: [
      ['lShoulder', 0.5, 0.32],
      ['rShoulder', 0.5, 0.32],
      ['lElbow', 0.42, 0.46],
      ['rElbow', 0.58, 0.46],
      ['lWrist', 0.4, 0.62],
      ['rWrist', 0.6, 0.62],
      ['hip', 0.5, 0.6],
      ['lKnee', 0.66, 0.72],
      ['rKnee', 0.34, 0.72],
      ['lAnkle', 0.68, 0.9],
      ['rAnkle', 0.32, 0.9],
    ],
  },
  bridge: {
    main: [
      ['lShoulder', 0.3, 0.62],
      ['rShoulder', 0.7, 0.62],
      ['lElbow', 0.28, 0.78],
      ['rElbow', 0.72, 0.78],
      ['lWrist', 0.28, 0.92],
      ['rWrist', 0.72, 0.92],
      ['hip', 0.5, 0.42],
      ['lKnee', 0.44, 0.78],
      ['rKnee', 0.56, 0.78],
      ['lAnkle', 0.42, 0.94],
      ['rAnkle', 0.58, 0.94],
    ],
  },
  march: {
    main: [
      ['lShoulder', 0.42, 0.2],
      ['rShoulder', 0.58, 0.2],
      ['lElbow', 0.5, 0.34],
      ['rElbow', 0.5, 0.34],
      ['lWrist', 0.5, 0.5],
      ['rWrist', 0.4, 0.34],
      ['hip', 0.5, 0.52],
      ['lKnee', 0.6, 0.58],
      ['rKnee', 0.44, 0.74],
      ['lAnkle', 0.66, 0.74],
      ['rAnkle', 0.42, 0.94],
    ],
  },
  bird: {
    main: [
      ['lShoulder', 0.34, 0.4],
      ['rShoulder', 0.66, 0.4],
      ['lElbow', 0.28, 0.56],
      ['rElbow', 0.5, 0.3],
      ['lWrist', 0.26, 0.72],
      ['rWrist', 0.56, 0.2],
      ['hip', 0.5, 0.56],
      ['lKnee', 0.62, 0.6],
      ['rKnee', 0.38, 0.74],
      ['lAnkle', 0.3, 0.9],
      ['rAnkle', 0.7, 0.9],
    ],
  },
  stretch: {
    main: [
      ['lShoulder', 0.42, 0.2],
      ['rShoulder', 0.58, 0.2],
      ['lElbow', 0.4, 0.34],
      ['rElbow', 0.6, 0.34],
      ['lWrist', 0.4, 0.48],
      ['rWrist', 0.6, 0.48],
      ['hip', 0.5, 0.5],
      ['lKnee', 0.44, 0.72],
      ['rKnee', 0.56, 0.72],
      ['lAnkle', 0.42, 0.94],
      ['rAnkle', 0.58, 0.94],
    ],
  },
}

// Exercise -> default pose resolution of common names.
const ALIASES = {
  squat: { key: 'squat', label: 'Squats' },
  squats: { key: 'squat', label: 'Squats' },
  'barbell squats': { key: 'squat', label: 'Barbell Squats' },
  'pistol squats': { key: 'squat', label: 'Pistol Squats' },
  'squat holds': { key: 'squat', label: 'Squat Holds' },
  pushup: { key: 'pushup', label: 'Push-Ups' },
  'push-up': { key: 'pushup', label: 'Push-Ups' },
  'push-ups': { key: 'pushup', label: 'Push-Ups' },
  pressup: { key: 'pushup', label: 'Push-Ups' },
  'wall push-ups': { key: 'pushup', label: 'Wall Push-Ups' },
  'incline push-ups': { key: 'pushup', label: 'Incline Push-Ups' },
  'diamond push-ups': { key: 'pushup', label: 'Diamond Push-Ups' },
  jumpingjack: { key: 'jumpingjack', label: 'Jumping Jacks' },
  'jumping jack': { key: 'jumpingjack', label: 'Jumping Jacks' },
  'jumping jacks': { key: 'jumpingjack', label: 'Jumping Jacks' },
  'box jumps': { key: 'jumpingjack', label: 'Box Jumps' },
  'sprint intervals': { key: 'jumpingjack', label: 'Sprint Intervals' },
  jumpingjacks: { key: 'jumpingjack', label: 'Jumping Jacks' },
  plank: { key: 'plank', label: 'Plank' },
  'knee plank': { key: 'plank', label: 'Knee Plank' },
  'hollow hold plank': { key: 'plank', label: 'Hollow Hold Plank' },
  'bear crawls': { key: 'plank', label: 'Bear Crawls' },
  'battle ropes': { key: 'plank', label: 'Battle Ropes' },
  lunge: { key: 'lunge', label: 'Lunges' },
  lunges: { key: 'lunge', label: 'Lunges' },
  stretch: { key: 'stretch', label: 'Stretching' },
  stretching: { key: 'stretch', label: 'Stretching' },
  'light jog / marching': { key: 'march', label: 'Light Jog / Marching' },
  'marching in place': { key: 'march', label: 'Marching in Place' },
  'running in place': { key: 'march', label: 'Running in Place' },
  'high knees': { key: 'march', label: 'High Knees' },
  'step-ups': { key: 'march', label: 'Step-Ups' },
  burpees: { key: 'burpee', label: 'Burpees' },
  mountain: { key: 'burpee', label: 'Mountain Climbers' },
  'mountain climbers': { key: 'burpee', label: 'Mountain Climbers' },
  'seated leg raises': { key: 'stretch', label: 'Seated Leg Raises' },
  'arm circles': { key: 'stretch', label: 'Arm Circles' },
  'cat-cow': { key: 'stretch', label: 'Cat-Cow' },
  'downward dog': { key: 'stretch', label: 'Downward Dog' },
  "child's pose": { key: 'stretch', label: "Child's Pose" },
  'forward fold': { key: 'stretch', label: 'Forward Fold' },
  'deep breathing': { key: 'stretch', label: 'Deep Breathing' },
  'glute bridges': { key: 'bridge', label: 'Glute Bridges' },
  'bird dog': { key: 'bird', label: 'Bird Dog' },
  'bench press': { key: 'pushup', label: 'Bench Press' },
  'tricep dips': { key: 'pushup', label: 'Tricep Dips' },
  deadlifts: { key: 'squat', label: 'Deadlifts' },
  'romanian deadlifts': { key: 'squat', label: 'Romanian Deadlifts' },
  'barbell rows': { key: 'stretch', label: 'Barbell Rows' },
  'overhead press': { key: 'stretch', label: 'Overhead Press' },
  'bicep curls': { key: 'stretch', label: 'Bicep Curls' },
  'lat pulldowns': { key: 'stretch', label: 'Lat Pulldowns' },
  'leg press': { key: 'squat', label: 'Leg Press' },
  'cable crossover': { key: 'stretch', label: 'Cable Crossover' },
  shrugs: { key: 'stretch', label: 'Shrugs' },
}

function resolve(exercise) {
  const norm = String(exercise || '')
    .toLowerCase()
    .trim()
  return ALIASES[norm] || (POSES[norm] ? { key: norm, label: exercise } : null)
}

const BONES = [
  ['neck', 'hip'],
  ['head', 'neck'],
  ['lShoulder', 'lElbow'],
  ['lElbow', 'lWrist'],
  ['rShoulder', 'rElbow'],
  ['rElbow', 'rWrist'],
  ['lShoulder', 'hip'],
  ['rShoulder', 'hip'],
  ['hip', 'lKnee'],
  ['lKnee', 'lAnkle'],
  ['hip', 'rKnee'],
  ['rKnee', 'rAnkle'],
]

export default function ExerciseIllustration({
  exercise,
  pose,
  size = '100%',
  className = '',
  color = 'var(--accent-2)',
  joint = 'var(--gold)',
}) {
  const info = resolve(exercise)
  if (!info) return null

  const poseSet = POSES[info.key]
  // Use the requested pose if valid; otherwise default to the exercise's own
  // configured pose (e.g. 'main' for plank/lunge) or its first pose.
  const poseKey =
    (pose && poseSet[pose] && pose) ||
    (poseSet.main && 'main') ||
    Object.keys(poseSet)[0]
  const appliedPose = poseSet[poseKey] ? poseGet(poseSet[poseKey]) : {}
  const joints = applyPose({ ...FIGURE }, appliedPose)

  const cx = (v) => v * 100
  const cy = (v) => v * 100

  const circles = Object.keys(joints).filter((k) => !['head', 'neck'].includes(k)).map((k) => (
    <circle key={k} cx={cx(joints[k].x)} cy={cy(joints[k].y)} r={2.6} fill={joint} />
  ))

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`ex-illustration ${className}`}
      style={{ overflow: 'visible' }}
      aria-label={info.label}
    >
      {/* head */}
      <circle
        cx={cx(joints.head.x)}
        cy={cy(joints.head.y)}
        r={joints.head.r * 100}
        fill="none"
        stroke={color}
        strokeWidth={2.6}
      />
      {/* bones */}
      {BONES.map(([a, b]) => {
        const pa = joints[a]
        const pb = joints[b]
        if (!pa || !pb) return null
        return (
          <line
            key={a + b}
            x1={cx(pa.x)}
            y1={cy(pa.y)}
            x2={cx(pb.x)}
            y2={cy(pb.y)}
            stroke={color}
            strokeWidth={3.4}
            strokeLinecap="round"
          />
        )
      })}
      {circles}
    </svg>
  )
}

function poseGet(pose) {
  const out = {}
  pose.forEach(([k, x, y]) => {
    out[k] = { x, y }
  })
  return out
}

function applyPose(figure, pose) {
  const out = { ...figure }
  Object.keys(pose).forEach((k) => {
    if (out[k]) out[k] = { ...out[k], ...pose[k] }
  })
  return out
}
