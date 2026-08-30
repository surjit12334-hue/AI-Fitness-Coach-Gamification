/**
 * Workout guide — per-exercise technique, form cues and common mistakes.
 *
 * Keys are lower-cased exercise names; unknown exercises fall back to a
 * generic "focus on form" guide.
 */

const GUIDE = {
  // ---- Squats & lower body ----
  squats: {
    cues: ['Feet shoulder-width, toes slightly out', 'Brace core, keep chest up', 'Sit hips back and down', 'Knees track over toes', 'Drive through heels to stand'],
    tips: ['Go as deep as you can while keeping heels flat', 'Keep knees from caving inward', 'Breathe in on the way down, out on the way up'],
  },
  'barbell squats': {
    cues: ['Bar across upper traps, hands just outside shoulders', 'Set feet shoulder-width, toes slightly out', 'Brace core and unrack with tight back', 'Sit hips back, keep chest proud', 'Stand by driving hips up and through heels'],
    tips: ['Keep wrists straight and elbows slightly forward', "Don't let the hips shoot up first", 'Use a spotter or safety bars at heavier loads'],
  },
  'pistol squats': {
    cues: ['Balance on one leg, other leg extended forward', 'Reach arms forward for counterbalance', 'Sit down slowly keeping heel planted', 'Keep the standing knee tracking over toes'],
    tips: ['Use a box or bench to start', 'Hold a light weight in front for balance', 'Control the descent — no dropping'],
  },
  lunges: {
    cues: ['Step forward, both knees at 90°', 'Keep torso upright', 'Back knee hovers just above the floor', 'Push through the front heel to return'],
    tips: ['Keep the front knee over the ankle, not past the toes', 'Maintain a tall spine the whole rep', 'Alternate legs or do all reps on one side first'],
  },
  'leg press': {
    cues: ['Feet shoulder-width on the platform', 'Lower until knees are about 90°', 'Keep lower back pressed into the pad', 'Press through the whole foot to return'],
    tips: ["Don't let knees collapse inward", 'Avoid locking knees at the top', 'Never round the lower back under load'],
  },
  'seated leg raises': {
    cues: ['Sit tall with legs extended', 'Slowly raise one leg to hip height', 'Hold briefly, then lower with control'],
    tips: ["Keep it slow to feel the core work", 'Do not swing or use momentum', 'Keep shoulders relaxed away from ears'],
  },
  'glute bridges': {
    cues: ['Lie on back, knees bent, feet flat', 'Squeeze glutes to lift hips', 'Form a straight line from shoulders to knees', 'Lower with control'],
    tips: ['Drive through the heels', 'Do not overarch the lower back at the top', 'Pause and squeeze at the top for 1–2s'],
  },
  'romanian deadlifts': {
    cues: ['Hinge at the hips, knees slightly bent', 'Slide the bar down the legs', 'Keep a flat neutral spine', 'Feel the hamstrings stretch, then drive hips forward'],
    tips: ['Push hips back, not knees forward', "Don't let the bar drift away from the legs", 'Finish by squeezing glutes, not overextending the back'],
  },
  deadlifts: {
    cues: ['Feet hip-width under the bar', 'Grip just outside the shins', 'Flat back, chest up, brace core', 'Push the floor away to stand tall', 'Lock out with glutes, then lower under control'],
    tips: ['Keep the bar close to your body throughout', "Don't round your back — keep it neutral", 'Start each rep with a fresh brace'],
  },

  // ---- Push / chest / arms ----
  pushup: {
    cues: ['Hands slightly wider than shoulders', 'Body in a straight line from head to heels', 'Lower chest to just above the floor', 'Squeeze chest and triceps to press up'],
    tips: ['Keep elbows at about 45° from your body', 'Brace core so hips don\'t sag or pike', 'If needed, drop to the knees or use a raised surface'],
  },
  'push-ups': {
    cues: ['Hands slightly wider than shoulders', 'Body in a straight line from head to heels', 'Lower chest to just above the floor', 'Press back up with control'],
    tips: ['Keep elbows at about 45° from your body', 'Keep hips from sagging', 'Control both the lowering and pressing phases'],
  },
  'wall push-ups': {
    cues: ['Hands on a wall at shoulder height', 'Step feet back, keep a straight line', 'Bend elbows to bring chest toward the wall', 'Press back out'],
    tips: ['Great for building toward floor push-ups', 'Keep feet flat and body rigid', 'Move slowly and under control'],
  },
  'diamond push-ups': {
    cues: ['Place hands together under the chest (thumbs/index form a diamond)', 'Lower chest to the hands', 'Keep elbows tucked close to the body', 'Press up emphasizing the triceps'],
    tips: ['Keep elbows close to your sides', 'Keep a rigid, straight body line', 'Easier on the knees if needed'],
  },
  'incline push-ups': {
    cues: ['Hands on a bench or elevated surface', 'Keep body in a straight line', 'Lower chest toward the surface', 'Press back up'],
    tips: ['The higher the surface, the easier the move', 'Keep core tight, hips level', 'Full range at the bottom'],
  },
  'bench press': {
    cues: ['Feet planted, back arched into the bench', 'Grip slightly wider than shoulders', 'Lower the bar to mid-chest under control', 'Press the bar up and slightly back'],
    tips: ['Keep wrists stacked over the forearms', "Don't bounce the bar off the chest", 'Retract shoulder blades and keep them pinned'],
  },
  'bicep curls': {
    cues: ['Stand tall, elbows pinned to your sides', 'Curl the weight up without swinging', 'Squeeze the biceps at the top', 'Lower slowly to full stretch'],
    tips: ["Don't use momentum — keep elbows fixed", 'Lower slowly for more tension', 'Keep wrists neutral (not bent back)'],
  },
  'tricep dips': {
    cues: ['Hands on a bench or bars behind you', 'Lower by bending the elbows to ~90°', 'Keep elbows pointing straight back', 'Press back up to full extension'],
    tips: ['Keep shoulders away from ears', "Don't dip too deep if it strains the shoulders", 'Keep legs close or extended for easier/harder'],
  },
  'overhead press': {
    cues: ['Bar or dumbbells at shoulder height', 'Brace core and glutes', 'Press straight up until arms are locked', 'Lower back to shoulders under control'],
    tips: ['Avoid arching the lower back — squeeze glutes', 'Keep the bar path close to your face', 'Do not lean back to push the weight'],
  },
  'barbell rows': {
    cues: ['Hinge forward with a flat back', 'Grip the bar, pull to the lower ribs', 'Squeeze the shoulder blades together', 'Lower the bar under control'],
    tips: ['Keep the back flat and still', 'Pull with the back, not by shrugging', "Don't use momentum to yank the bar"],
  },
  'lat pulldowns': {
    cues: ['Grip the bar slightly wider than shoulders', 'Lean back slightly, chest up', 'Pull the bar to the upper chest', 'Control the return to full stretch'],
    tips: ['Pull with the lats, not the arms', "Don't lean too far back", 'Avoid yanking with momentum'],
  },
  'cable crossover': {
    cues: ['Set pulleys above head height', 'Step forward with a slight lean', 'Squeeze chest to bring hands together', 'Open the arms slowly back out'],
    tips: ['Keep a soft bend in the elbows', 'Focus on the chest squeeze at the midline', 'Control the stretch on the way out'],
  },
  shrugs: {
    cues: ['Hold weights at your sides', 'Shrug shoulders straight up to the ears', 'Squeeze at the top, pause', 'Lower under control'],
    tips: ["Don't roll the shoulders in circles", 'Keep arms straight, use only the traps', 'Lift straight up for maximal tension'],
  },

  // ---- Jumping / cardio ----
  'jumping jack': {
    cues: ['Start with feet together, arms at sides', 'Jump feet out while raising arms overhead', 'Land softly, then jump back together', 'Keep a steady rhythm'],
    tips: ['Land on the balls of the feet', 'Keep a light bounce, don\'t lock the knees', 'Keep shoulders relaxed'],
  },
  'jumping jacks': {
    cues: ['Start with feet together, arms at sides', 'Jump feet out while raising arms overhead', 'Land softly, then jump back together'],
    tips: ['Land softly on the balls of the feet', 'Keep a steady, controlled rhythm', 'Keep core engaged throughout'],
  },
  'box jumps': {
    cues: ['Stand in front of a sturdy box', 'Swing arms and jump onto the box', 'Land softly with knees bent', 'Stand tall, then step down'],
    tips: ['Land quietly and softly', 'Choose a box height you can control', 'Step down — never jump down'],
  },
  'sprint intervals': {
    cues: ['Start at a comfortable pace to warm the legs', 'Sprint at max effort for the interval', 'Recover by walking or jogging slowly', 'Repeat for the prescribed rounds'],
    tips: ['Warm up before sprinting', 'Maintain upright posture and pump the arms', 'Listen to your body — recover fully between sets'],
  },
  burpees: {
    cues: ['Drop into a squat with hands on the floor', 'Kick feet back into a plank', 'Do a push-up (or step back)', 'Jump the feet forward, then jump up', 'Land with knees soft'],
    tips: ['Keep the chest up and core tight', 'Move at a pace you can maintain', 'Modify by stepping back instead of jumping'],
  },
  'mountain climbers': {
    cues: ['Start in a high plank', 'Drive one knee toward the chest', 'Switch legs quickly and rhythmically', 'Keep hips low and core braced'],
    tips: ['Keep the hips level, don\'t bounce them', 'Keep your shoulders over your hands', 'Start slow, then build the speed'],
  },
  'jumpingjacks': {
    cues: ['Start with feet together, arms at sides', 'Jump feet out while raising arms overhead', 'Land softly, then back together'],
    tips: ['Land softly on the balls of the feet', 'Keep a steady rhythm', 'Keep core engaged'],
  },

  // ---- Core / holds ----
  plank: {
    cues: ['Forearms on the floor, elbows under shoulders', 'Body in a straight line from head to heels', 'Brace core and squeeze glutes', 'Breathe steadily and hold'],
    tips: ["Don't let the hips sag or pike up", 'Keep the neck neutral, gaze to the floor', 'Quality of the hold beats duration'],
  },
  'knee plank': {
    cues: ['Rest on knees with forearms on the floor', 'Body in a straight line from knees to head', 'Brace core and hold', 'Keep hips level'],
    tips: ['A gentler entry to the full plank', 'Keep the lower back from sagging', 'Breathe steadily throughout'],
  },
  'hollow hold plank': {
    cues: ['You are already in a plank', 'Pull the belly button toward the spine', 'Squeeze glutes to protect the lower back', 'Keep a rigid, straight body line'],
    tips: ['This is a full-body brace, not just the arms', "Don't let the hips sag", 'Breathe calmly even while braced'],
  },
  'bear crawls': {
    cues: ['Start on hands and knees, knees hovering', 'Lift knees slightly off the floor', 'Crawl forward with opposite hand/foot', 'Move with control, keep hips level'],
    tips: ['Keep hips low and level', 'Move slowly and deliberately', 'Keep shoulders stacked over hands'],
  },

  // ---- Marching / mobility ----
  'marching in place': {
    cues: ['Stand tall, pump the arms', 'Lift each knee to hip height', 'Keep a steady rhythm', 'Breathe evenly'],
    tips: ['Land softly on the whole foot', 'Keeps it low-impact and joint-friendly', 'Great warm-up to raise your heart rate'],
  },
  'light jog / marching': {
    cues: ['Start at an easy, conversational pace', 'Keep your posture tall and relaxed', 'Pump your arms gently', 'Keep the effort light'],
    tips: ['This is a warm-up, not a sprint', 'Land softly to protect the joints', 'Use it to gradually raise body temperature'],
  },
  'running in place': {
    cues: ['Stand tall, arms bent at 90°', 'Drive knees up and pump arms', 'Land softly on the balls of the feet', 'Keep a steady rhythm'],
    tips: ['Keep the core lightly engaged', 'Control your breathing', 'Increase pace gradually'],
  },
  'high knees': {
    cues: ['Stand tall, drive knees up to hip height', 'Pump the opposite arm', 'Stay on the balls of your feet', 'Keep a fast, controlled rhythm'],
    tips: ['Keep the torso tall, don\'t lean back', 'Stay light on your feet', 'Start slow to warm up'],
  },
  'step-ups': {
    cues: ['Face a sturdy step or bench', 'Step up with a full foot on the surface', 'Drive through the heel to stand tall', 'Lower back down with control, then switch'],
    tips: ['Keep the knee tracking over the toes', 'Push through the heel, not the ball of the foot', 'Use a box height you can control'],
  },
  'arm circles': {
    cues: ['Extend arms out to your sides', 'Make small circles, then larger ones', 'Circle forward, then reverse', 'Keep the movement smooth'],
    tips: ['Start small and build the range', 'Keep shoulders loose, not hunched', 'Great for warming up the shoulder joints'],
  },

  // ---- Flexibility / stretch ----
  stretch: {
    cues: ['Move slowly into a comfortable stretch', 'Breathe out as you deepen the stretch', 'Hold without bouncing', 'Focus on the target muscle group'],
    tips: ['Stretch to mild tension, never sharp pain', 'Hold each stretch for 20–30 seconds', 'Breathe steadily throughout'],
  },
  stretching: {
    cues: ['Move slowly into a comfortable stretch', 'Breathe out as you deepen the stretch', 'Hold without bouncing', 'Relax into the position'],
    tips: ['Go to mild tension, not pain', 'Hold each stretch for 20–30 seconds', 'Best done when the body is warm'],
  },
  'cat-cow': {
    cues: ['Start on all fours, wrists under shoulders', 'Inhale: arch the back, look up (cow)', 'Exhale: round the back, tuck the chin (cat)', 'Move slowly with your breath'],
    tips: ['Move with your breath, not against it', 'Keep the movement fluid and gentle', 'Great for spinal mobility'],
  },
  'downward dog': {
    cues: ['Start on all fours, tuck toes', 'Lift hips up and back into an inverted V', 'Press heels toward the floor, lengthen the spine', 'Relax the neck, breathe'],
    tips: ['Bend the knees if the hamstrings are tight', 'Keep the fingers spread and palms firm', 'Pedal the feet gently to warm the legs'],
  },
  "child's pose": {
    cues: ['Kneel and sit back on the heels', 'Fold forward, arms extended', 'Rest the forehead on the floor', 'Breathe deeply into the back'],
    tips: ['Let the hips settle toward the heels', 'Relax the shoulders away from the ears', 'A restful, calming stretch'],
  },
  'forward fold': {
    cues: ['Stand with feet hip-width', 'Hinge at the hips to fold forward', 'Let the arms and head hang heavy', 'Keep a slight bend in the knees'],
    tips: ['Lengthen the spine, don\'t force the hamstrings', 'Bend the knees as needed', 'Let gravity do the work'],
  },
  'deep breathing': {
    cues: ['Sit or lie comfortably', 'Breathe in through the nose, expanding the belly', 'Exhale slowly through the mouth or nose', 'Keep the breaths smooth and even'],
    tips: ['Let the exhale be longer than the inhale', 'Focus on slow, deep, steady breaths', 'A powerful cool-down for recovery'],
  },

  // ---- Intense equipment / other ----
  'battle ropes': {
    cues: ['Stand with feet shoulder-width', 'Grip one rope end in each hand', 'Create waves by whipping the arms up and down', 'Keep knees soft and core braced'],
    tips: ['Control the movement, don\'t fight the ropes', 'Keep a strong athletic stance', 'Breathe consistently, this is fast'],
  },
}

const FALLBACK = {
  cues: ['Set up with proper footing and a neutral spine', 'Brace your core before each rep', 'Move through a controlled, full range of motion', 'Breathe in on the way down, out on the way up'],
  tips: ['Focus on form over load', 'Speed up only when your technique is solid', 'Stop if you feel sharp pain — not just muscle burn'],
}

function normalize(name) {
  return String(name || '').toLowerCase().trim()
}

export function getExerciseGuide(name) {
  const key = normalize(name)
  if (GUIDE[key]) return GUIDE[key]
  return FALLBACK
}

export default getExerciseGuide
