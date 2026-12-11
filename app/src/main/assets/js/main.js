// المحرك الرئيسي للعبة بيت الملاحظة — محلي بالكامل بدون إنترنت
import { buildHouse } from "./house.js";
import { ANOMALIES } from "./anomalies.js";
import { FirstPersonController } from "./controls.js";
import { soundEngine } from "./audio.js";

const TOTAL_DAYS = 10;
const PS1_INTERNAL_HEIGHT = 400;

const canvas = document.getElementById("game-canvas");
const hud = document.getElementById("hud");
const dayBadge = document.getElementById("day-badge");
const startScreen = document.getElementById("start-screen");
const guideModal = document.getElementById("guide-modal");
const pauseMenu = document.getElementById("pause-menu");
const victoryScreen = document.getElementById("victory-screen");
const victoryRankTag = document.getElementById("victory-rank-tag");
const victoryDesc = document.getElementById("victory-desc");
const victoryStats = document.getElementById("victory-stats");
const transitionOverlay = document.getElementById("transition-overlay");
const transitionTitle = document.getElementById("transition-title");
const transitionSub = document.getElementById("transition-sub");

// أزرار القوائم
const startBtn = document.getElementById("start-btn");
const guideBtn = document.getElementById("guide-btn");
const closeGuideBtn = document.getElementById("close-guide-btn");
const menuBtn = document.getElementById("menu-btn");
const resumeBtn = document.getElementById("resume-btn");
const restartRunBtn = document.getElementById("restart-run-btn");
const backHomeBtn = document.getElementById("back-home-btn");
const restartBtn = document.getElementById("restart-btn");
const victoryHomeBtn = document.getElementById("victory-home-btn");
const volumeSlider = document.getElementById("volume-slider");
const muteBtn = document.getElementById("mute-btn");
const sensButtons = document.querySelectorAll(".sens-btn");

// إعداد مشهد WebGL المحلي بأسلوب PS1 وظلال ناعمة
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1f1712);
scene.fog = new THREE.Fog(0x2a1f18, 10.5, 25);

const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.08, 35);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;

function resizePS1Renderer() {
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  const aspect = w / h;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();

  const renderHeight = PS1_INTERNAL_HEIGHT;
  const renderWidth = Math.max(1, Math.round(renderHeight * aspect));
  renderer.setSize(renderWidth, renderHeight, false);
}
resizePS1Renderer();
window.addEventListener("resize", resizePS1Renderer);

// بناء المنزل الموسع
const house = buildHouse(scene);
const controller = new FirstPersonController(camera, canvas, house.colliders);

// حالة اللعبة وسياق التغييرات
const gameState = {
  day: 1,
  hasAnomaly: false,
  activeAnomaly: null,
  usedAnomalyIds: new Set(),
  mistakesCount: 0,
  anomaliesSolved: 0,
  isTransitioning: false,
  isPlaying: false,
  isPaused: false,
  doorAnim: null, // { pivot, dir, progress }
  ctx: {
    day: 1,
    soundEngine,
    fanAnomalySpeed: null,
    clockAnomalySpeed: null,
    blueFire: false,
    heavyClockTicks: false,
  },
};

function toArabicDigits(num) {
  return String(num).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
}

function resetHouseBeforeDay() {
  if (gameState.activeAnomaly) {
    gameState.activeAnomaly.revert(house.refs, gameState.ctx);
    gameState.activeAnomaly = null;
  }
  for (const anomaly of ANOMALIES) {
    anomaly.revert(house.refs, gameState.ctx);
  }
  house.refs.frontDoorPivot.rotation.y = 0;
  house.refs.backDoorPivot.rotation.y = 0;
  gameState.doorAnim = null;
  gameState.hasAnomaly = false;
  controller.resetPose(0, 0, 0, 0);
}

function setupDay(dayNumber) {
  gameState.ctx.day = dayNumber;
  resetHouseBeforeDay();
  gameState.day = dayNumber;

  if (dayNumber === 1) {
    gameState.usedAnomalyIds.clear();
    gameState.hasAnomaly = false;
    soundEngine.setStereoMode("calm", 1);
  } else {
    soundEngine.setStereoMode("calm", dayNumber);
    const unusedPool = ANOMALIES.filter((item) => !gameState.usedAnomalyIds.has(item.id));
    const shouldSpawnAnomaly = unusedPool.length > 0 && Math.random() < 0.5;

    if (shouldSpawnAnomaly) {
      const picked = unusedPool[Math.floor(Math.random() * unusedPool.length)];
      gameState.usedAnomalyIds.add(picked.id);
      gameState.activeAnomaly = picked;
      gameState.hasAnomaly = true;
      picked.apply(house.refs, gameState.ctx);
    } else {
      gameState.hasAnomaly = false;
    }
  }

  dayBadge.textContent = `اليوم ${toArabicDigits(gameState.day)} / ${toArabicDigits(TOTAL_DAYS)}`;
}

function isInsideZone(x, z, zone) {
  return x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ;
}

function showTransition(kind, title, sub, durationMs, onDone) {
  transitionOverlay.classList.remove("hidden", "good", "bad");
  transitionOverlay.classList.add(kind);
  transitionTitle.textContent = title;
  transitionSub.textContent = sub;

  setTimeout(() => {
    transitionOverlay.classList.add("hidden");
    onDone();
  }, durationMs);
}

function populateVictoryScreen() {
  if (gameState.mistakesCount === 0) {
    victoryRankTag.textContent = "النهاية المثالية — بلا أي خطأ";
    victoryDesc.textContent = "ملاحظة فولاذية! أكملت الأيام العشرة من المحاولة الأولى دون أي خطأ.";
  } else if (gameState.mistakesCount <= 2) {
    victoryRankTag.textContent = "نهاية المراقب المتمرس";
    victoryDesc.textContent = "أداء رائع! اكتشفت التغييرات الدقيقة وتخطيت البيت بنجاح.";
  } else {
    victoryRankTag.textContent = "نهاية الصمود والمثابرة";
    victoryDesc.textContent = "لم تستسلم رغم الإعادة لليوم الأول، ونجحت أخيراً في إتمام اليوم العاشر.";
  }
  victoryStats.innerHTML = `
    <span>الأخطاء: ${toArabicDigits(gameState.mistakesCount)}</span>
    <span>التغييرات المكتشفة: ${toArabicDigits(gameState.anomaliesSolved)}</span>
  `;
}

function handleDoorCross(doorType) {
  if (gameState.isTransitioning || !gameState.isPlaying || gameState.isPaused) return;
  gameState.isTransitioning = true;
  controller.setEnabled(false);

  // حركة فتح الباب ثلاثية الأبعاد + الصوت
  gameState.doorAnim = {
    pivot: doorType === "front" ? house.refs.frontDoorPivot : house.refs.backDoorPivot,
    dir: doorType === "front" ? 1 : -1,
    progress: 0,
  };
  soundEngine.playDoorOpen();

  const isCorrect =
    (doorType === "front" && !gameState.hasAnomaly) ||
    (doorType === "back" && gameState.hasAnomaly);

  if (isCorrect) {
    if (gameState.hasAnomaly) {
      gameState.anomaliesSolved += 1;
    }

    if (gameState.day >= TOTAL_DAYS) {
      soundEngine.playVictoryFanfare();
      showTransition(
        "good",
        "انتهى اليوم العاشر!",
        "لقد عبرت جميع الأيام بنجاح",
        1000,
        () => {
          gameState.isPlaying = false;
          gameState.isTransitioning = false;
          soundEngine.stopStereo();
          hud.classList.add("hidden");
          populateVictoryScreen();
          victoryScreen.classList.remove("hidden");
        }
      );
    } else {
      soundEngine.playSuccessChime();
      const nextDay = gameState.day + 1;
      showTransition(
        "good",
        "اختيار صحيح",
        `الانتقال إلى اليوم ${toArabicDigits(nextDay)}`,
        900,
        () => {
          setupDay(nextDay);
          gameState.isTransitioning = false;
          controller.setEnabled(true);
        }
      );
    }
  } else {
    gameState.mistakesCount += 1;
    soundEngine.playResetTone();
    const reason =
      gameState.hasAnomaly && gameState.activeAnomaly
        ? `كان هناك تغيير (${gameState.activeAnomaly.categoryAr}) في ${gameState.activeAnomaly.roomAr}: ${gameState.activeAnomaly.descriptionAr}`
        : "كان البيت طبيعياً تماماً — العودة لليوم ١";
    showTransition("bad", "اختيار خاطئ — العودة لليوم ١", reason, 1850, () => {
      setupDay(1);
      gameState.isTransitioning = false;
      controller.setEnabled(true);
    });
  }
}

function startNewRun() {
  soundEngine.unlock();
  soundEngine.playMenuClick();
  startScreen.classList.add("hidden");
  guideModal.classList.add("hidden");
  pauseMenu.classList.add("hidden");
  victoryScreen.classList.add("hidden");
  hud.classList.remove("hidden");
  gameState.mistakesCount = 0;
  gameState.anomaliesSolved = 0;
  gameState.isPaused = false;
  setupDay(1);
  gameState.isPlaying = true;
  gameState.isTransitioning = false;
  controller.setEnabled(true);
}

function togglePauseMenu(open) {
  if (!gameState.isPlaying || gameState.isTransitioning) return;
  soundEngine.playMenuClick();
  gameState.isPaused = open;
  if (open) {
    controller.setEnabled(false);
    pauseMenu.classList.remove("hidden");
  } else {
    pauseMenu.classList.add("hidden");
    controller.setEnabled(true);
  }
}

function returnToHomeMenu() {
  soundEngine.playMenuClick();
  soundEngine.stopStereo();
  gameState.isPlaying = false;
  gameState.isPaused = false;
  gameState.isTransitioning = false;
  controller.setEnabled(false);
  resetHouseBeforeDay();
  pauseMenu.classList.add("hidden");
  victoryScreen.classList.add("hidden");
  hud.classList.add("hidden");
  startScreen.classList.remove("hidden");
}

// ربط أزرار القوائم المتحركة
startBtn.addEventListener("click", startNewRun);
restartBtn.addEventListener("click", startNewRun);
restartRunBtn.addEventListener("click", startNewRun);

guideBtn.addEventListener("click", () => {
  soundEngine.unlock();
  soundEngine.playMenuClick();
  guideModal.classList.remove("hidden");
});
closeGuideBtn.addEventListener("click", () => {
  soundEngine.playMenuClick();
  guideModal.classList.add("hidden");
});

menuBtn.addEventListener("click", () => togglePauseMenu(true));
resumeBtn.addEventListener("click", () => togglePauseMenu(false));
backHomeBtn.addEventListener("click", returnToHomeMenu);
victoryHomeBtn.addEventListener("click", returnToHomeMenu);

volumeSlider.addEventListener("input", () => {
  const v = Number(volumeSlider.value) / 100;
  soundEngine.setVolume(v);
});

muteBtn.addEventListener("click", () => {
  const nextMuted = !soundEngine.muted;
  soundEngine.setMuted(nextMuted);
  muteBtn.textContent = nextMuted ? "مكتوم" : "مفعّل";
  muteBtn.classList.toggle("active", !nextMuted);
});

sensButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    soundEngine.playMenuClick();
    sensButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    controller.setLookSensitivity(Number(btn.dataset.sens));
  });
});

window.addEventListener("keydown", (e) => {
  if (e.code === "KeyP" && gameState.isPlaying && !gameState.isTransitioning) {
    togglePauseMenu(!gameState.isPaused);
  }
});

function detectSurface(x, z) {
  // بلاط المطبخ أو الحمام
  if ((x < -1.6 && z > -0.7) || (x > 1.6 && z > -0.1 && z < 3.7)) {
    return "tile";
  }
  // السجادات في الممر وغرفة الجلوس وغرفة النوم
  if (
    (Math.abs(x) < 0.7 && Math.abs(z) < 5.7) ||
    (x > -6.6 && x < -3.4 && z > -5.2 && z < -1.8) ||
    (x > 3.5 && x < 5.5 && z > -4.8 && z < -2.2)
  ) {
    return "rug";
  }
  return "wood";
}

// حلقة التحديث والرسم والأنميشن
let prevTime = performance.now();
let stepAccumulator = 0;
let bobPhase = 0;
let clockTickAccum = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - prevTime) / 1000);
  prevTime = now;
  const elapsed = now * 0.001;

  // أنميشن العناصر الحية بالمنزل
  const fanSpeed = gameState.ctx.fanAnomalySpeed !== null ? gameState.ctx.fanAnomalySpeed : 2.1;
  house.refs.ceilingFanGroup.rotation.y += fanSpeed * dt;

  // عقارب ساعة الممر المتحركة
  const clockRate = gameState.ctx.clockAnomalySpeed !== null ? gameState.ctx.clockAnomalySpeed : 0.1;
  house.refs.clockMinPivot.rotation.x -= clockRate * dt;
  house.refs.clockHourPivot.rotation.x -= clockRate * 0.083 * dt;

  // دوران بكرتي جهاز الأغاني
  house.refs.stereoReel1.rotation.x += 2.2 * dt;
  house.refs.stereoReel2.rotation.x += 2.2 * dt;

  // وميض جمر المدفأة
  const firePulse = 0.85 + Math.sin(elapsed * 7.5) * 0.15;
  house.refs.fireEmberMat.color.setHex(
    gameState.ctx.blueFire
      ? firePulse > 0.86 ? 0x3be0ff : 0x1e98c9
      : firePulse > 0.86 ? 0xff8a33 : 0xd9561c
  );

  // أنميشن فتح الباب عند العبور
  if (gameState.doorAnim) {
    gameState.doorAnim.progress = Math.min(1, gameState.doorAnim.progress + dt * 3.4);
    gameState.doorAnim.pivot.rotation.y =
      gameState.doorAnim.dir * gameState.doorAnim.progress * 1.25;
  }

  // تحديث التغيير المتحرك إن وجد
  if (gameState.hasAnomaly && gameState.activeAnomaly && gameState.activeAnomaly.onUpdate) {
    gameState.activeAnomaly.onUpdate(house.refs, elapsed);
  }

  if (gameState.isPlaying && !gameState.isTransitioning && !gameState.isPaused) {
    const bobOffset = Math.sin(bobPhase) * 0.032;
    const moved = controller.update(dt, bobOffset);

    soundEngine.updateSpatialAudio(controller.x, controller.z);

    clockTickAccum += dt;
    if (clockTickAccum >= 1.0) {
      clockTickAccum = 0;
      soundEngine.playClockTick(controller.x, controller.z, gameState.ctx.heavyClockTicks);
    }

    if (moved > 0.002) {
      bobPhase += moved * 4.5;
      stepAccumulator += moved;
      if (stepAccumulator >= 0.72) {
        stepAccumulator = 0;
        soundEngine.playFootstep(detectSurface(controller.x, controller.z));
      }
    } else {
      bobPhase = 0;
      stepAccumulator = 0.42;
    }

    if (isInsideZone(controller.x, controller.z, house.doorZones.front)) {
      handleDoorCross("front");
    } else if (isInsideZone(controller.x, controller.z, house.doorZones.back)) {
      handleDoorCross("back");
    }
  }

  renderer.render(scene, camera);
}

setupDay(1);
requestAnimationFrame(animate);
