// ملف بيانات التغييرات الغريبة الموحد (٣٢ تغييراً: سهل، صعب، مضحك، مرعب)
// كل تغيير يضم دالتي apply و revert (و onUpdate اختيارياً للحركة المستمرة)

export const ANOMALIES = [
  // ==================== ١. تغييرات سهلة (٨) ====================
  {
    id: "living_painting_tilt",
    categoryAr: "سهل",
    roomAr: "غرفة الجلوس",
    descriptionAr: "اللوحة المعلقة مالت وتبدل رسمها إلى قمر قرمزي",
    apply(refs) {
      refs.paintingGroup.rotation.x = 0.28;
      refs.paintingArtMat.map = refs.paintingAnomalyTex;
    },
    revert(refs) {
      refs.paintingGroup.rotation.x = 0;
      refs.paintingArtMat.map = refs.paintingNormalTex;
    },
  },
  {
    id: "living_tv_static",
    categoryAr: "سهل",
    roomAr: "غرفة الجلوس",
    descriptionAr: "شاشة التلفاز عرضت تشويشاً وعيناً حمراء",
    apply(refs) {
      refs.tvScreenMat.map = refs.tvAnomalyTex;
    },
    revert(refs) {
      refs.tvScreenMat.map = refs.tvNormalTex;
    },
  },
  {
    id: "hallway_cold_light",
    categoryAr: "سهل",
    roomAr: "الممر",
    descriptionAr: "تحولت إضاءة الممر الدافئة إلى لون فيروزي بارد",
    apply(refs) {
      refs.hallLight.color.setHex(0x4de8d0);
      refs.hallLight.intensity = 1.4;
      refs.hallBulbMat.color.setHex(0x66fff0);
    },
    revert(refs) {
      refs.hallLight.color.setHex(0xffcf8b);
      refs.hallLight.intensity = 1.15;
      refs.hallBulbMat.color.setHex(0xffdf9a);
    },
  },
  {
    id: "kitchen_night_window",
    categoryAr: "سهل",
    roomAr: "المطبخ",
    descriptionAr: "نافذة المطبخ تحولت إلى ليل حالك مع هلال",
    apply(refs) {
      refs.kitchenWindowMat.map = refs.windowDarkTex;
    },
    revert(refs) {
      refs.kitchenWindowMat.map = refs.windowGlowTex;
    },
  },
  {
    id: "bedroom_night_window",
    categoryAr: "سهل",
    roomAr: "غرفة النوم",
    descriptionAr: "نافذة غرفة النوم تحولت إلى سماء ليلية مظلمة",
    apply(refs) {
      refs.bedroomWindowMat.map = refs.windowDarkTex;
    },
    revert(refs) {
      refs.bedroomWindowMat.map = refs.windowGlowTex;
    },
  },
  {
    id: "bathroom_red_water",
    categoryAr: "سهل",
    roomAr: "الحمام",
    descriptionAr: "ماء حوض الاستحمام تحول إلى لون أحمر غريب",
    apply(refs) {
      refs.bathWaterMat.color.setHex(0xb82525);
    },
    revert(refs) {
      refs.bathWaterMat.color.setHex(0x7ac7de);
    },
  },
  {
    id: "study_pc_error",
    categoryAr: "سهل",
    roomAr: "غرفة المكتب",
    descriptionAr: "شاشة الحاسوب عرضت شاشة خطأ زرقاء ووجهاً تحذيرياً",
    apply(refs) {
      refs.pcScreenMat.map = refs.pcErrorTex;
    },
    revert(refs) {
      refs.pcScreenMat.map = refs.pcNormalTex;
    },
  },
  {
    id: "hallway_swapped_mats",
    categoryAr: "سهل",
    roomAr: "الممر",
    descriptionAr: "تبدل لون سجادتي الترحيب أمام الباب الأمامي والخلفي",
    apply(refs) {
      refs.frontMat.color.setHex(0x7a4236);
      refs.backMat.color.setHex(0x3e6b48);
    },
    revert(refs) {
      refs.frontMat.color.setHex(0x3e6b48);
      refs.backMat.color.setHex(0x7a4236);
    },
  },

  // ==================== ٢. تغييرات صعبة ودقيقة (٨) ====================
  {
    id: "living_book_missing",
    categoryAr: "صعب",
    roomAr: "غرفة الجلوس",
    descriptionAr: "الكتاب المفتوح اختفى من فوق طاولة القهوة",
    apply(refs) {
      refs.coffeeBook.visible = false;
    },
    revert(refs) {
      refs.coffeeBook.visible = true;
    },
  },
  {
    id: "living_fan_reverse",
    categoryAr: "صعب",
    roomAr: "غرفة الجلوس",
    descriptionAr: "مروحة السقف تدور بالعكس بسرعة مائلة غير طبيعية",
    apply(refs, ctx) {
      ctx.fanAnomalySpeed = -12.0;
      refs.ceilingFanGroup.rotation.z = 0.14;
    },
    revert(refs, ctx) {
      ctx.fanAnomalySpeed = null;
      refs.ceilingFanGroup.rotation.z = 0;
    },
  },
  {
    id: "kitchen_fridge_open",
    categoryAr: "صعب",
    roomAr: "المطبخ",
    descriptionAr: "مغناطيسات الثلاجة اختفت وبابها مزاح قليلاً",
    apply(refs) {
      refs.fridgeMagnets.visible = false;
      refs.fridgeDoor.rotation.y = 0.25;
      refs.fridgeDoor.position.x = -2.42;
    },
    revert(refs) {
      refs.fridgeMagnets.visible = true;
      refs.fridgeDoor.rotation.y = 0;
      refs.fridgeDoor.position.x = -2.35;
    },
  },
  {
    id: "kitchen_missing_apples",
    categoryAr: "صعب",
    roomAr: "المطبخ",
    descriptionAr: "التفاحات اختفت من طبق الفاكهة على الطاولة",
    apply(refs) {
      refs.applesGroup.visible = false;
    },
    revert(refs) {
      refs.applesGroup.visible = true;
    },
  },
  {
    id: "hallway_clock_backward",
    categoryAr: "صعب",
    roomAr: "الممر",
    descriptionAr: "عقارب ساعة الحائط تدور بسرعة عكسية غريبة",
    apply(refs, ctx) {
      ctx.clockAnomalySpeed = -14.0;
    },
    revert(refs, ctx) {
      ctx.clockAnomalySpeed = null;
    },
  },
  {
    id: "bedroom_missing_pillow",
    categoryAr: "صعب",
    roomAr: "غرفة النوم",
    descriptionAr: "إحدى وسائد السرير اختفت تماماً",
    apply(refs) {
      refs.bedPillow2.visible = false;
    },
    revert(refs) {
      refs.bedPillow2.visible = true;
    },
  },
  {
    id: "bathroom_mirror_dark",
    categoryAr: "صعب",
    roomAr: "الحمام",
    descriptionAr: "مرآة الحمام أصبحت سوداء معتمة بلا انعكاس",
    apply(refs) {
      refs.bathMirrorMat.map = refs.mirrorDarkTex;
    },
    revert(refs) {
      refs.bathMirrorMat.map = refs.mirrorNormalTex;
    },
  },
  {
    id: "study_globe_floating",
    categoryAr: "صعب",
    roomAr: "غرفة المكتب",
    descriptionAr: "الكرة الأرضية تطفو وتدور فوق المكتب",
    apply() {},
    onUpdate(refs, t) {
      refs.studyGlobe.position.y = 1.15 + Math.sin(t * 2.6) * 0.12;
      refs.studyGlobe.rotation.y = t * 2.2;
    },
    revert(refs) {
      refs.studyGlobe.position.y = 0.79;
      refs.studyGlobe.rotation.y = 0;
    },
  },

  // ==================== ٣. تغييرات مضحكة (٨) ====================
  {
    id: "stereo_zalama_song",
    categoryAr: "مضحك",
    roomAr: "غرفة الجلوس",
    descriptionAr: "جهاز الأغاني بدّل الموسيقى الهادئة إلى أغنية «زلمة»!",
    apply(refs, ctx) {
      refs.stereoScreenMat.map = refs.stereoZalamaTex;
      ctx.soundEngine.setStereoMode("zalama", ctx.day);
    },
    onUpdate(refs, t) {
      refs.stereoReel1.rotation.x = t * 9;
      refs.stereoReel2.rotation.x = t * 9;
    },
    revert(refs, ctx) {
      refs.stereoScreenMat.map = refs.stereoNormalTex;
      if (ctx && ctx.soundEngine) {
        ctx.soundEngine.setStereoMode("calm", ctx.day || 1);
      }
    },
  },
  {
    id: "living_giant_mug",
    categoryAr: "مضحك",
    roomAr: "غرفة الجلوس",
    descriptionAr: "كوب القهوة على الطاولة تضخم بشكل مضحك",
    apply(refs) {
      refs.coffeeMug.scale.set(3.8, 3.8, 3.8);
    },
    revert(refs) {
      refs.coffeeMug.scale.set(1, 1, 1);
    },
  },
  {
    id: "kitchen_chair_flipped",
    categoryAr: "مضحك",
    roomAr: "المطبخ",
    descriptionAr: "كرسي طاولة الطعام انقلب رأساً على عقب",
    apply(refs) {
      refs.anomalyChair.position.set(-5.38, 0.96, 3.4);
      refs.anomalyChair.rotation.set(Math.PI, Math.PI * 0.28, 0);
    },
    revert(refs) {
      refs.anomalyChair.position.set(-5.32, 0, 3.4);
      refs.anomalyChair.rotation.set(0, Math.PI / 2, 0);
    },
  },
  {
    id: "kitchen_floating_pot",
    categoryAr: "مضحك",
    roomAr: "المطبخ",
    descriptionAr: "قدر الطبخ يطفو ويرقص في الهواء فوق الموقد",
    apply() {},
    onUpdate(refs, t) {
      refs.cookingPot.position.y = 1.82 + Math.sin(t * 3.4) * 0.14;
      refs.cookingPot.rotation.set(0.22, t * 1.6, -0.18);
    },
    revert(refs) {
      refs.cookingPot.position.set(-7.52, 0.99, 5.65);
      refs.cookingPot.rotation.set(0, 0, 0);
    },
  },
  {
    id: "hallway_triple_vases",
    categoryAr: "مضحك",
    roomAr: "الممر",
    descriptionAr: "المزهرية على طاولة الممر تكاثرت إلى ثلاث مزهريات",
    apply(refs) {
      refs.hallVaseExtra1.visible = true;
      refs.hallVaseExtra2.visible = true;
    },
    revert(refs) {
      refs.hallVaseExtra1.visible = false;
      refs.hallVaseExtra2.visible = false;
    },
  },
  {
    id: "bathroom_giant_duck",
    categoryAr: "مضحك",
    roomAr: "الحمام",
    descriptionAr: "بطة الاستحمام الصغيرة تضخمت لتملأ الحوض كله",
    apply(refs) {
      refs.bathDuck.scale.set(4.5, 4.5, 4.5);
      refs.bathDuck.position.set(6.55, 0.56, 1.8);
    },
    onUpdate(refs, t) {
      refs.bathDuck.rotation.y = Math.sin(t * 2.0) * 0.35;
    },
    revert(refs) {
      refs.bathDuck.scale.set(1, 1, 1);
      refs.bathDuck.position.set(6.4, 0.57, 1.8);
      refs.bathDuck.rotation.set(0, 0, 0);
    },
  },
  {
    id: "study_chair_spinning",
    categoryAr: "مضحك",
    roomAr: "غرفة المكتب",
    descriptionAr: "كرسي المكتب يدور حول نفسه دون توقف",
    apply() {},
    onUpdate(refs, t) {
      refs.studyChair.rotation.y = t * 3.8;
    },
    revert(refs) {
      refs.studyChair.rotation.y = Math.PI;
    },
  },
  {
    id: "living_plant_ceiling",
    categoryAr: "مضحك",
    roomAr: "غرفة الجلوس",
    descriptionAr: "النبتة المنزلية طالت حتى السقف وتغير لونها للبنفسجي",
    apply(refs) {
      refs.livingPlant.scale.set(1.25, 2.55, 1.25);
      refs.plantLeavesMat.color.setHex(0x5b326e);
    },
    revert(refs) {
      refs.livingPlant.scale.set(1, 1, 1);
      refs.plantLeavesMat.color.setHex(0x457d43);
    },
  },

  // ==================== ٤. تغييرات مرعبة وغامضة (٨) ====================
  {
    id: "hallway_watching_eyes",
    categoryAr: "مرعب",
    roomAr: "الممر",
    descriptionAr: "عيون بيضاء متوهجة تراقبك فوق علاقة المعاطف",
    apply(refs) {
      refs.watchingEyes.visible = true;
    },
    onUpdate(refs, t) {
      refs.watchingEyes.position.y = 2.02 + Math.sin(t * 2.2) * 0.04;
    },
    revert(refs) {
      refs.watchingEyes.visible = false;
      refs.watchingEyes.position.y = 2.02;
    },
  },
  {
    id: "living_fireplace_blue",
    categoryAr: "مرعب",
    roomAr: "غرفة الجلوس",
    descriptionAr: "جمر المدفأة تحول إلى نار زرقاء باردة",
    apply(refs, ctx) {
      ctx.blueFire = true;
      refs.fireEmberMat.color.setHex(0x2cd4ff);
    },
    revert(refs, ctx) {
      ctx.blueFire = false;
      refs.fireEmberMat.color.setHex(0xff7b29);
    },
  },
  {
    id: "hallway_portrait_scary",
    categoryAr: "مرعب",
    roomAr: "الممر",
    descriptionAr: "الصورة العائلية في الممر تبدلت إلى وجه شاحب مظلم",
    apply(refs) {
      refs.portraitArtMat.map = refs.portraitScaryTex;
    },
    revert(refs) {
      refs.portraitArtMat.map = refs.portraitNormalTex;
    },
  },
  {
    id: "hallway_giant_clock",
    categoryAr: "مرعب",
    roomAr: "الممر",
    descriptionAr: "ساعة الممر تضخمت وانقلبت رأساً على عقب بدقات ثقيلة",
    apply(refs, ctx) {
      refs.hallClock.scale.set(1.65, 1.65, 1.65);
      refs.hallClock.rotation.x = Math.PI;
      ctx.heavyClockTicks = true;
    },
    revert(refs, ctx) {
      refs.hallClock.scale.set(1, 1, 1);
      refs.hallClock.rotation.x = 0;
      ctx.heavyClockTicks = false;
    },
  },
  {
    id: "bedroom_lamp_blood",
    categoryAr: "مرعب",
    roomAr: "غرفة النوم",
    descriptionAr: "مصباح السرير سقط وتوهج بالأحمر مع وقوف الوسائد عمودياً",
    apply(refs) {
      refs.bedLampGroup.position.set(7.55, 0.64, -5.0);
      refs.bedLampGroup.rotation.z = 1.35;
      refs.bedLampShadeMat.color.setHex(0xff4238);
      refs.bedroomLight.color.setHex(0xff8e80);
      refs.bedPillow1.rotation.z = Math.PI / 2;
      refs.bedPillow1.position.y = 0.75;
      refs.bedPillow2.rotation.z = Math.PI / 2;
      refs.bedPillow2.position.y = 0.75;
    },
    revert(refs) {
      refs.bedLampGroup.position.set(7.55, 0.52, -5.0);
      refs.bedLampGroup.rotation.z = 0;
      refs.bedLampShadeMat.color.setHex(0xffdf99);
      refs.bedroomLight.color.setHex(0xffcf92);
      refs.bedPillow1.rotation.z = 0;
      refs.bedPillow1.position.y = 0.62;
      refs.bedPillow2.rotation.z = 0;
      refs.bedPillow2.position.y = 0.62;
    },
  },
  {
    id: "bedroom_shadow_figure",
    categoryAr: "مرعب",
    roomAr: "غرفة النوم",
    descriptionAr: "ظل طويل بعيون مضيئة يقف ساكناً في زاوية غرفة النوم",
    apply(refs) {
      refs.shadowFigure.visible = true;
    },
    onUpdate(refs, t) {
      refs.shadowFigure.rotation.y = Math.sin(t * 0.9) * 0.12;
    },
    revert(refs) {
      refs.shadowFigure.visible = false;
      refs.shadowFigure.rotation.y = 0;
    },
  },
  {
    id: "bathroom_bloody_mirror",
    categoryAr: "مرعب",
    roomAr: "الحمام",
    descriptionAr: "ظهرت عبارة «انظر خلفك» باللون الأحمر على مرآة الحمام",
    apply(refs) {
      refs.bathMirrorMat.map = refs.mirrorBloodyTex;
    },
    revert(refs) {
      refs.bathMirrorMat.map = refs.mirrorNormalTex;
    },
  },
  {
    id: "kitchen_knives_hover",
    categoryAr: "مرعب",
    roomAr: "المطبخ",
    descriptionAr: "ثلاث سكاكين تحوم عمودياً فوق طاولة الطعام",
    apply(refs) {
      refs.knivesGroup.visible = true;
    },
    onUpdate(refs, t) {
      refs.knivesGroup.position.y = Math.sin(t * 2.5) * 0.09;
      refs.knivesGroup.rotation.y = t * 0.7;
    },
    revert(refs) {
      refs.knivesGroup.visible = false;
      refs.knivesGroup.position.y = 0;
      refs.knivesGroup.rotation.y = 0;
    },
  },
];
