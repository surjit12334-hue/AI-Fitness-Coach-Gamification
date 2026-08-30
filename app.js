(() => {
  const STORAGE_KEY = "fitpulse_state_v1";
  const ACHIEVEMENTS = [
    { id: "first_workout", emoji: "🚀", name: "First Steps", desc: "Log your first workout", check: (s) => s.workouts.length >= 1 },
    { id: "ten_workouts", emoji: "🔥", name: "Getting Serious", desc: "Log 10 workouts", check: (s) => s.workouts.length >= 10 },
    { id: "fifty_workouts", emoji: "⚡", name: "Iron Will", desc: "Log 50 workouts", check: (s) => s.workouts.length >= 50 },
    { id: "streak_3", emoji: "📅", name: "On Fire", desc: "3-day streak", check: (s) => s.streak >= 3 },
    { id: "streak_7", emoji: "🌋", name: "Unstoppable", desc: "7-day streak", check: (s) => s.streak >= 7 },
    { id: "streak_30", emoji: "🏆", name: "Marathon Mind", desc: "30-day streak", check: (s) => s.streak >= 30 },
    { id: "level_5", emoji: "⭐", name: "Level 5", desc: "Reach level 5", check: (s) => xpForLevel(s.xp) >= 5 },
    { id: "level_10", emoji: "👑", name: "Level 10", desc: "Reach level 10", check: (s) => xpForLevel(s.xp) >= 10 },
    { id: "cardio_5", emoji: "🏃", name: "Cardio Cannon", desc: "5 cardio workouts", check: (s) => countByType(s.workouts, "cardio") >= 5 },
    { id: "strength_5", emoji: "🏋️", name: "Strength Builder", desc: "5 strength workouts", check: (s) => countByType(s.workouts, "strength") >= 5 },
    { id: "hr_week", emoji: "🎯", name: "Goal Crusher", desc: "Hit weekly target 5 times", check: (s) => s.weeksMet >= 5 },
  ];

  let state;

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        state = JSON.parse(raw);
        return;
      } catch (e) {}
    }
    state = defaultState();
  }

  function defaultState() {
    return {
      profile: null,
      xp: 0,
      streak: 0,
      lastWorkoutDate: null,
      workouts: [],
      weeksMet: 0,
      weekKey: null,
      weekCount: 0,
      unlocked: [],
      sessionUnlock: [],
    };
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function xpForLevel(xp) {
    // quadratic-ish: level = floor(sqrt(xp/100)) + 1
    return Math.floor(Math.sqrt(xp / 100)) + 1;
  }

  function xpIntoLevel(xp) {
    const lvl = xpForLevel(xp);
    const prev = 100 * Math.pow(lvl - 1, 2);
    const cur = 100 * Math.pow(lvl, 2);
    return { prev, cur, into: xp - prev, span: cur - prev };
  }

  function countByType(workouts, type) {
    return workouts.filter((w) => w.type === type).length;
  }

  function dateKey(d) {
    return d.toISOString().slice(0, 10);
  }

  function currentWeekKey() {
    const d = new Date();
    const day = (d.getDay() + 6) % 7; // Monday start
    d.setDate(d.getDate() - day);
    return dateKey(d);
  }

  function computeXP(intensity, duration) {
    const base = { easy: 5, moderate: 10, hard: 15 }[intensity] || 10;
    return base + Math.floor(duration / 10) * 2;
  }

  function updateStreak() {
    const today = dateKey(new Date());
    if (state.lastWorkoutDate === today) return;
    const yesterday = dateKey(new Date(Date.now() - 86400000));
    if (state.lastWorkoutDate === yesterday) {
      state.streak += 1;
    } else {
      state.streak = 1;
    }
    state.lastWorkoutDate = today;
  }

  function updateWeek() {
    const wk = currentWeekKey();
    if (state.weekKey !== wk) {
      // check if previous week met target
      if (state.weekKey && state.profile && state.weekCount >= state.profile.weeklyDays) {
        state.weeksMet += 1;
      }
      state.weekKey = wk;
      state.weekCount = 0;
    }
    state.weekCount += 1;
  }

  function coachAdvice() {
    const p = state.profile;
    const week = state.weekCount;
    const remain = p.weeklyDays - week;

    let msg = `Hey ${p.name}! `;
    if (remain > 0) {
      msg += `You've done ${week} workout${week === 1 ? "" : "s"} this week — just ${remain} more to hit your goal of ${p.weeklyDays}. `;
    } else {
      msg += `You've already hit your weekly goal of ${p.weeklyDays} workouts — outstanding! `;
    }

    const recent = state.workouts[state.workouts.length - 1];
    if (recent) {
      msg += `Nice ${recent.type} session of ${recent.duration} min. `;
    }

    if (p.level === "beginner") {
      msg += "Tips: keep sessions to 20–30 min, hydrate well, and prioritize consistency over intensity.";
    } else if (p.level === "intermediate") {
      msg += "Tips: add progressive overload each week and balance strength with active recovery.";
    } else {
      msg += "Tips: vary intensity with periodization and track your recovery days as seriously as workouts.";
    }
    return msg;
  }

  function processUnlocks() {
    const newly = [];
    for (const a of ACHIEVEMENTS) {
      if (!state.unlocked.includes(a.id) && a.check(state)) {
        state.unlocked.push(a.id);
        newly.push(a);
        state.xp += 25;
      }
    }
    state.sessionUnlock = newly;
    return newly;
  }

  function addWorkout(type, duration, intensity) {
    const gained = computeXP(intensity, duration);
    const beforeLvl = xpForLevel(state.xp);
    state.xp += gained;
    state.workouts.push({
      type,
      duration,
      intensity,
      date: new Date().toISOString(),
      xp: gained,
    });
    updateStreak();
    updateWeek();
    const unlocks = processUnlocks();
    const afterLvl = xpForLevel(state.xp);
    save();
    render();

    let toastText = `+${gained} XP earned!`;
    if (afterLvl > beforeLvl) {
      toastText += `  Level up → ${afterLvl}! 🎉`;
    }
    showToast(toastText);
    for (const u of unlocks) {
      setTimeout(() => showToast(`🏆 Achievement unlocked: ${u.name}!`), 700);
    }
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), 4000);
  }

  const TYPE_EMOJI = { cardio: "🏃", strength: "🏋️", yoga: "🧘", hiit: "⚡", walk: "🚶" };

  function render() {
    const isSetup = !state.profile;

    document.getElementById("setup-screen").classList.toggle("hidden", !isSetup);
    document.getElementById("app-screen").classList.toggle("hidden", isSetup);

    const sum = document.getElementById("profile-summary");
    if (state.profile) {
      sum.textContent = `${state.profile.name} • ${goalLabel(state.profile.goal)} • ${state.profile.level} (${state.profile.weeklyDays}x/wk)`;
    } else {
      sum.textContent = "";
    }

    if (isSetup) return;

    const lvl = xpForLevel(state.xp);
    const { into, span } = xpIntoLevel(state.xp);

    document.getElementById("st-level").textContent = lvl;
    document.getElementById("st-xp").textContent = state.xp;
    document.getElementById("st-streak").textContent = state.streak;
    document.getElementById("st-week").textContent = `${state.weekCount}/${state.profile.weeklyDays}`;

    const fill = document.getElementById("xp-bar-fill");
    const label = document.getElementById("xp-bar-label");
    fill.style.width = `${Math.min(100, (into / span) * 100)}%`;
    label.textContent = `${into}/${span} XP to level ${lvl + 1}`;

    document.getElementById("coach-msg").textContent = coachAdvice();

    // history
    const hl = document.getElementById("history-list");
    hl.innerHTML = "";
    [...state.workouts].reverse().forEach((w) => {
      const li = document.createElement("li");
      const left = document.createElement("span");
      left.textContent = `${TYPE_EMOJI[w.type] || "💪"} ${cap(w.type)} • ${w.duration}min • ${cap(w.intensity)}`;
      const mid = document.createElement("span");
      mid.className = "h-date";
      mid.textContent = new Date(w.date).toLocaleDateString();
      const xp = document.createElement("span");
      xp.className = "h-xp";
      xp.textContent = `+${w.xp} XP`;
      li.append(left, mid, xp);
      hl.appendChild(li);
    });
    if (state.workouts.length === 0) {
      const li = document.createElement("li");
      li.textContent = "No workouts yet. Log your first one!";
      li.style.color = "var(--muted)";
      hl.appendChild(li);
    }

    // badges
    const box = document.getElementById("badges");
    box.innerHTML = "";
    ACHIEVEMENTS.forEach((a) => {
      const unlocked = state.unlocked.includes(a.id);
      const div = document.createElement("div");
      div.className = `badge ${unlocked ? "unlocked-true" : "locked"}`;
      div.innerHTML = `<span class="b-emoji">${a.emoji}</span>
        <span class="b-name">${a.name}</span>
        <span class="b-desc">${a.desc}</span>`;
      box.appendChild(div);
    });
  }

  function cap(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function goalLabel(g) {
    return { "fat-loss": "Fat Loss", "muscle-gain": "Muscle Gain", endurance: "Endurance", general: "General" }[g] || g;
  }

  // ----- Events -----
  document.getElementById("setup-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.profile = {
      name: document.getElementById("s-name").value.trim() || "Athlete",
      goal: document.getElementById("s-goal").value,
      level: document.getElementById("s-level").value,
      weeklyDays: parseInt(document.getElementById("s-days").value, 10) || 3,
    };
    save();
    render();
    showToast(`Welcome, ${state.profile.name}! 🎉`);
  });

  document.getElementById("log-form").addEventListener("submit", (e) => {
    e.preventDefault();
    addWorkout(
      document.getElementById("w-type").value,
      parseInt(document.getElementById("w-duration").value, 10) || 30,
      document.getElementById("w-intensity").value
    );
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    if (confirm("Reset all progress?")) {
      state = defaultState();
      save();
      render();
    }
  });

  // ----- Init -----
  load();
  render();
})();
