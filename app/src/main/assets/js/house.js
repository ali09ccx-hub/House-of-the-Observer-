// بناء المنزل الموسّع (٦ غرف + جهاز تشغيل أغاني + عناصر متحركة) بأسلوب PS1
import { createHouseTextures } from "./textures.js";

const WALL_HEIGHT = 3.2;

export function buildHouse(scene) {
  const tex = createHouseTextures();
  const colliders = [];
  const houseGroup = new THREE.Group();
  scene.add(houseGroup);

  const matWall = new THREE.MeshLambertMaterial({ map: tex.wallPlaster });
  const matCeiling = new THREE.MeshLambertMaterial({ color: 0xf4e8d8 });
  const matWoodDark = new THREE.MeshLambertMaterial({ color: 0x56331b });
  const matWoodWarm = new THREE.MeshLambertMaterial({ color: 0x8d5832 });
  const matCream = new THREE.MeshLambertMaterial({ color: 0xf2e6d5 });
  const matSofa = new THREE.MeshLambertMaterial({ color: 0xb55d3d });
  const matSofaDark = new THREE.MeshLambertMaterial({ color: 0x8f4329 });
  const matPillow = new THREE.MeshLambertMaterial({ color: 0xe9c46a });
  const matCounter = new THREE.MeshLambertMaterial({ color: 0xdccdb9 });
  const matMetal = new THREE.MeshLambertMaterial({ color: 0xaab4bd });
  const matBrass = new THREE.MeshLambertMaterial({ color: 0xe3b549 });
  const matBlanket = new THREE.MeshLambertMaterial({ color: 0xc96c45 });
  const matPot = new THREE.MeshLambertMaterial({ color: 0xb85c38 });
  const matCurtain = new THREE.MeshLambertMaterial({ color: 0xa44a38 });
  const matBlack = new THREE.MeshLambertMaterial({ color: 0x202124 });

  function addBox(w, h, d, x, y, z, mat, options = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    if (options.rotY) mesh.rotation.y = options.rotY;
    mesh.castShadow = options.castShadow !== false;
    mesh.receiveShadow = options.receiveShadow !== false;
    houseGroup.add(mesh);
    if (options.collide) {
      colliders.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
      });
    }
    return mesh;
  }

  function addWall(minX, maxX, minZ, maxZ, yBottom = 0, yTop = WALL_HEIGHT, collide = true) {
    const w = maxX - minX;
    const d = maxZ - minZ;
    const h = yTop - yBottom;
    return addBox(w, h, d, (minX + maxX) / 2, yBottom + h / 2, (minZ + maxZ) / 2, matWall, {
      collide,
      castShadow: true,
      receiveShadow: true,
    });
  }

  function addDoorwayFrame(x, z, width, alongZ) {
    const h = 2.35;
    if (alongZ) {
      addBox(0.26, h, 0.1, x, h / 2, z - width / 2, matWoodDark, { castShadow: false });
      addBox(0.26, h, 0.1, x, h / 2, z + width / 2, matWoodDark, { castShadow: false });
      addBox(0.28, 0.12, width + 0.2, x, h + 0.04, z, matWoodDark, { castShadow: false });
    } else {
      addBox(0.1, h, 0.26, x - width / 2, h / 2, z, matWoodDark, { castShadow: false });
      addBox(0.1, h, 0.26, x + width / 2, h / 2, z, matWoodDark, { castShadow: false });
      addBox(width + 0.2, 0.12, 0.28, x, h + 0.04, z, matWoodDark, { castShadow: false });
    }
  }

  // --- 1. الأرضيات والأسقف (٦ غرف: ١٦م × ١٥م) ---
  const addFloor = (w, d, x, z, map) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0, z);
    m.receiveShadow = true;
    houseGroup.add(m);
  };
  addFloor(6.5, 6.9, -4.85, -4.1, tex.floorWood);   // غرفة الجلوس
  addFloor(6.5, 8.3, -4.85, 3.4, tex.kitchenTile); // المطبخ والطعام
  addFloor(3.2, 15.2, 0, 0, tex.hallWood);         // الممر
  addFloor(6.5, 7.4, 4.8, -3.85, tex.floorWood);   // غرفة النوم
  addFloor(6.5, 3.8, 4.8, 1.8, tex.bathTile);      // الحمام
  addFloor(6.5, 3.9, 4.8, 5.6, tex.floorWood);     // غرفة المكتب والتخزين

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(16.4, 15.4), matCeiling);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, WALL_HEIGHT, 0);
  houseGroup.add(ceiling);

  // --- 2. الجدران ---
  addWall(-8.2, 8.2, -7.7, -7.5);
  addWall(-8.2, 8.2, 7.5, 7.7);
  addWall(-8.2, -8.0, -7.7, 7.7);
  addWall(8.0, 8.2, -7.7, 7.7);

  // جدار الممر الغربي
  addWall(-1.7, -1.5, -7.5, -5.4);
  addWall(-1.7, -1.5, -2.6, 1.8);
  addWall(-1.7, -1.5, 4.2, 7.5);
  addWall(-1.7, -1.5, -5.4, -2.6, 2.35, WALL_HEIGHT, false);
  addWall(-1.7, -1.5, 1.8, 4.2, 2.35, WALL_HEIGHT, false);
  addDoorwayFrame(-1.6, -4.0, 2.8, true);
  addDoorwayFrame(-1.6, 3.0, 2.4, true);

  // الفاصل بين غرفة الجلوس والمطبخ
  addWall(-8.0, -5.6, -0.8, -0.6);
  addWall(-3.4, -1.7, -0.8, -0.6);
  addWall(-5.6, -3.4, -0.8, -0.6, 2.35, WALL_HEIGHT, false);
  addDoorwayFrame(-4.5, -0.7, 2.2, false);

  // جدار الممر الشرقي (مداخل النوم والحمام والمكتب)
  addWall(1.5, 1.7, -7.5, -4.2);
  addWall(1.5, 1.7, -2.0, 0.8);
  addWall(1.5, 1.7, 2.6, 4.6);
  addWall(1.5, 1.7, 6.4, 7.5);
  addWall(1.5, 1.7, -4.2, -2.0, 2.35, WALL_HEIGHT, false);
  addWall(1.5, 1.7, 0.8, 2.6, 2.35, WALL_HEIGHT, false);
  addWall(1.5, 1.7, 4.6, 6.4, 2.35, WALL_HEIGHT, false);
  addDoorwayFrame(1.6, -3.1, 2.2, true);
  addDoorwayFrame(1.6, 1.7, 1.8, true);
  addDoorwayFrame(1.6, 5.5, 1.8, true);

  // فواصل الغرف الشرقية
  addWall(1.7, 8.0, -0.2, 0.0); // بين النوم والحمام
  addWall(1.7, 8.0, 3.6, 3.8);  // بين الحمام والمكتب

  // --- 3. البابان الرئيسيان مع حركة دوران حقيقية عند العبور ---
  function createExitDoor(zWall, facingSign, signTex, doorTex, handleMat, matColor) {
    const frameGroup = new THREE.Group();
    frameGroup.position.set(0, 0, zWall);

    const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.42, 0.18), matWoodDark);
    leftPost.position.set(-0.62, 1.21, 0);
    const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.42, 0.18), matWoodDark);
    rightPost.position.set(0.62, 1.21, 0);
    const topLintel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.2), matWoodDark);
    topLintel.position.set(0, 2.44, 0);

    // محور مفصلات الباب
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.55, 0, 0);
    const doorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 2.32, 0.08),
      new THREE.MeshLambertMaterial({ map: doorTex })
    );
    doorPanel.position.set(0.55, 1.16, 0);
    doorPanel.castShadow = true;

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.14), handleMat);
    handle.position.set(0.95, 1.05, facingSign * 0.055);
    doorPivot.add(doorPanel, handle);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.42),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    sign.position.set(0, 2.78, facingSign * 0.06);
    if (facingSign < 0) sign.rotation.y = Math.PI;

    const sconce = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.12, 0.14),
      new THREE.MeshBasicMaterial({ color: 0xffe4ad })
    );
    sconce.position.set(0, 3.04, facingSign * 0.1);

    frameGroup.add(leftPost, rightPost, topLintel, doorPivot, sign, sconce);
    houseGroup.add(frameGroup);

    const mat = new THREE.MeshLambertMaterial({ color: matColor });
    addBox(1.38, 0.025, 0.8, 0, 0.012, zWall + facingSign * 0.52, mat, { castShadow: false });
    return { doorPivot, mat };
  }

  const frontDoor = createExitDoor(-7.42, 1, tex.frontSign, tex.frontDoor, matBrass, 0x3e6b48);
  const backDoor = createExitDoor(7.42, -1, tex.backSign, tex.backDoor, matMetal, 0x7a4236);

  // --- 4. غرفة الجلوس ---
  const livingRug = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.02, 3.4),
    new THREE.MeshLambertMaterial({ map: tex.rug })
  );
  livingRug.position.set(-5.0, 0.01, -3.5);
  livingRug.receiveShadow = true;
  houseGroup.add(livingRug);

  // الأريكة + اللوحة فوقها
  addBox(1.0, 0.28, 2.7, -7.1, 0.22, -3.5, matSofaDark, { collide: true });
  addBox(0.88, 0.14, 0.82, -7.05, 0.42, -4.38, matSofa);
  addBox(0.88, 0.14, 0.82, -7.05, 0.42, -3.5, matSofa);
  addBox(0.88, 0.14, 0.82, -7.05, 0.42, -2.62, matSofa);
  addBox(0.24, 0.62, 2.7, -7.48, 0.66, -3.5, matSofaDark);
  addBox(1.0, 0.34, 0.24, -7.1, 0.52, -4.73, matSofaDark);
  addBox(1.0, 0.34, 0.24, -7.1, 0.52, -2.27, matSofaDark);
  addBox(0.26, 0.28, 0.38, -7.18, 0.6, -4.2, matPillow);
  addBox(0.26, 0.28, 0.38, -7.18, 0.6, -2.8, matPillow);

  const paintingGroup = new THREE.Group();
  paintingGroup.position.set(-7.94, 1.94, -3.5);
  const paintingFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.98, 1.48), matWoodDark);
  const paintingArtMat = new THREE.MeshBasicMaterial({ map: tex.paintingNormal });
  const paintingArt = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.82), paintingArtMat);
  paintingArt.rotation.y = Math.PI / 2;
  paintingArt.position.x = 0.04;
  paintingGroup.add(paintingFrame, paintingArt);
  houseGroup.add(paintingGroup);

  // طاولة القهوة + كوب + كتاب
  addBox(0.82, 0.06, 1.38, -5.0, 0.36, -3.5, matWoodWarm, { collide: true });
  addBox(0.08, 0.34, 0.08, -5.32, 0.17, -4.1, matWoodDark);
  addBox(0.08, 0.34, 0.08, -4.68, 0.17, -4.1, matWoodDark);
  addBox(0.08, 0.34, 0.08, -5.32, 0.17, -2.9, matWoodDark);
  addBox(0.08, 0.34, 0.08, -4.68, 0.17, -2.9, matWoodDark);

  const coffeeMug = new THREE.Group();
  coffeeMug.position.set(-4.95, 0.39, -3.82);
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 8), matCream);
  mugBody.position.y = 0.065;
  const mugHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.03), matCream);
  mugHandle.position.set(0.065, 0.065, 0);
  coffeeMug.add(mugBody, mugHandle);
  houseGroup.add(coffeeMug);

  const coffeeBook = addBox(0.3, 0.055, 0.38, -5.05, 0.415, -3.15, matPillow);
  addBox(0.08, 0.11, 0.08, -4.85, 0.44, -3.45, matBrass);

  // المدفأة الدافئة (شمال غرب غرفة الجلوس)
  addBox(1.5, 1.25, 0.66, -6.55, 0.625, -7.14, new THREE.MeshLambertMaterial({ map: tex.brick }), {
    collide: true,
  });
  addBox(1.66, 0.12, 0.78, -6.55, 1.28, -7.12, matWoodDark);
  addBox(0.95, 1.75, 0.52, -6.55, 2.2, -7.22, new THREE.MeshLambertMaterial({ map: tex.brick }));
  addBox(0.76, 0.54, 0.1, -6.55, 0.32, -6.82, matBlack, { castShadow: false });
  const fireEmberMat = new THREE.MeshBasicMaterial({ color: 0xff7b29 });
  const fireEmber = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.14), fireEmberMat);
  fireEmber.position.set(-6.55, 0.22, -6.81);
  houseGroup.add(fireEmber);

  // التلفاز والطاولة + مكتبة كتب
  addBox(1.55, 0.56, 0.56, -4.45, 0.28, -7.12, matWoodDark, { collide: true });
  addBox(0.45, 0.1, 0.34, -4.0, 0.61, -7.08, new THREE.MeshLambertMaterial({ color: 0x3f434a }));
  addBox(0.82, 0.58, 0.46, -4.6, 0.85, -7.12, new THREE.MeshLambertMaterial({ color: 0x353538 }));
  const tvScreenMat = new THREE.MeshBasicMaterial({ map: tex.tvNormal });
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.44), tvScreenMat);
  tvScreen.position.set(-4.6, 0.86, -6.885);
  houseGroup.add(tvScreen);

  addBox(1.16, 2.0, 0.46, -2.55, 1.0, -7.18, matWoodDark, { collide: true });
  const booksPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 1.78),
    new THREE.MeshLambertMaterial({ map: tex.bookshelf })
  );
  booksPlane.position.set(-2.55, 1.0, -6.945);
  houseGroup.add(booksPlane);

  // جهاز تشغيل الأغاني (المسجل) في زاوية غرفة الجلوس قرب الممر
  addBox(0.58, 0.78, 0.92, -2.18, 0.39, -2.1, matWoodWarm, { collide: true });
  addBox(0.36, 0.26, 0.62, -2.18, 0.91, -2.1, matBlack);
  // سماعتان + شاشة عرض LCD + بكرتا كاسيت دوارتان
  addBox(0.38, 0.22, 0.16, -2.17, 0.91, -2.32, new THREE.MeshLambertMaterial({ color: 0x33373d }));
  addBox(0.38, 0.22, 0.16, -2.17, 0.91, -1.88, new THREE.MeshLambertMaterial({ color: 0x33373d }));
  const stereoScreenMat = new THREE.MeshBasicMaterial({ map: tex.stereoNormal });
  const stereoScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.14), stereoScreenMat);
  stereoScreen.rotation.y = Math.PI / 2;
  stereoScreen.position.set(-1.99, 0.95, -2.1);
  const stereoReel1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 8), matBrass);
  stereoReel1.rotation.z = Math.PI / 2;
  stereoReel1.position.set(-1.99, 0.84, -2.15);
  const stereoReel2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 8), matBrass);
  stereoReel2.rotation.z = Math.PI / 2;
  stereoReel2.position.set(-1.99, 0.84, -2.05);
  houseGroup.add(stereoScreen, stereoReel1, stereoReel2);

  // مروحة السقف المتحركة في غرفة الجلوس
  const ceilingFanGroup = new THREE.Group();
  ceilingFanGroup.position.set(-4.8, WALL_HEIGHT - 0.16, -3.8);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 8), matBrass);
  ceilingFanGroup.add(fanHub);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.03, 0.18), matWoodDark);
    blade.rotation.y = (i * Math.PI) / 2;
    blade.position.set(Math.cos((i * Math.PI) / 2) * 0.5, 0, Math.sin((i * Math.PI) / 2) * 0.5);
    ceilingFanGroup.add(blade);
  }
  houseGroup.add(ceilingFanGroup);

  // نبتة غرفة الجلوس
  const livingPlant = new THREE.Group();
  livingPlant.position.set(-7.35, 0, -1.38);
  const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.38, 8), matPot);
  potMesh.position.y = 0.19;
  const plantStem = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.65, 0.06), matWoodDark);
  plantStem.position.y = 0.65;
  const plantLeavesMat = new THREE.MeshLambertMaterial({ color: 0x457d43 });
  const leafGroup = new THREE.Group();
  leafGroup.position.y = 0.92;
  for (let i = 0; i < 4; i++) {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.2), plantLeavesMat);
    leaf.rotation.y = (i * Math.PI) / 2;
    leaf.rotation.z = 0.25;
    leaf.position.set(Math.cos((i * Math.PI) / 2) * 0.16, 0.05 * (i % 2), Math.sin((i * Math.PI) / 2) * 0.16);
    leafGroup.add(leaf);
  }
  const topLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22), plantLeavesMat);
  topLeaf.position.y = 0.18;
  leafGroup.add(topLeaf);
  livingPlant.add(potMesh, plantStem, leafGroup);
  houseGroup.add(livingPlant);
  colliders.push({ minX: -7.62, maxX: -7.08, minZ: -1.65, maxZ: -1.11 });

  // --- 5. المطبخ وغرفة الطعام ---
  addBox(0.84, 0.9, 4.4, -7.54, 0.45, 5.1, matCounter, { collide: true });
  addBox(2.5, 0.9, 0.84, -5.85, 0.45, 7.04, matCounter, { collide: true });
  addBox(0.9, 0.06, 4.44, -7.54, 0.93, 5.1, matWoodWarm);
  addBox(2.54, 0.06, 0.9, -5.85, 0.93, 7.04, matWoodWarm);
  addBox(0.45, 0.78, 1.8, -7.74, 2.25, 5.9, matWoodWarm);

  // نافذة المطبخ
  const kitchenWindowMat = new THREE.MeshBasicMaterial({ map: tex.windowGlow });
  const kitchenWindow = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.0), kitchenWindowMat);
  kitchenWindow.rotation.y = Math.PI / 2;
  kitchenWindow.position.set(-7.94, 1.85, 3.2);
  houseGroup.add(kitchenWindow);

  // موقد وحوض وقدر طبخ وميكروويف
  addBox(0.58, 0.04, 0.68, -7.52, 0.98, 5.65, matBlack);
  addBox(0.52, 0.04, 0.74, -7.52, 0.96, 3.25, matMetal);
  addBox(0.05, 0.24, 0.05, -7.82, 1.08, 3.25, matMetal);
  addBox(0.48, 0.3, 0.38, -6.2, 1.11, 7.06, matCream);

  const cookingPot = new THREE.Group();
  cookingPot.position.set(-7.52, 0.99, 5.65);
  const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.18, 10), matMetal);
  potBody.position.y = 0.09;
  const potLid = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.03, 10), matBrass);
  potLid.position.y = 0.19;
  cookingPot.add(potBody, potLid);
  houseGroup.add(cookingPot);
  addBox(0.18, 0.2, 0.18, -7.48, 1.08, 4.3, matBrass);

  // الثلاجة + المغناطيسات
  addBox(0.82, 2.1, 0.82, -2.35, 1.05, 7.0, matCream, { collide: true });
  const fridgeDoor = addBox(0.8, 1.38, 0.06, -2.35, 0.72, 6.57, matCream);
  const fridgeMagnets = new THREE.Group();
  const mag1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.02), matSofa);
  mag1.position.set(-2.2, 1.66, 6.57);
  const mag2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.02), matPillow);
  mag2.position.set(-2.08, 1.54, 6.57);
  fridgeMagnets.add(mag1, mag2);
  houseGroup.add(fridgeMagnets);

  // طاولة الطعام + فواكه + سكاكين عائمة مخفية للتغيير
  addBox(1.36, 0.07, 1.14, -4.3, 0.76, 3.4, matWoodWarm, { collide: true });
  addBox(0.09, 0.75, 0.09, -4.85, 0.375, 2.95, matWoodDark);
  addBox(0.09, 0.75, 0.09, -3.75, 0.375, 2.95, matWoodDark);
  addBox(0.09, 0.75, 0.09, -4.85, 0.375, 3.85, matWoodDark);
  addBox(0.09, 0.75, 0.09, -3.75, 0.375, 3.85, matWoodDark);

  addBox(0.32, 0.08, 0.32, -4.3, 0.83, 3.4, matPillow);
  const applesGroup = new THREE.Group();
  const ap1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshLambertMaterial({ color: 0xc93b2b }));
  ap1.position.set(-4.24, 0.9, 3.35);
  const ap2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshLambertMaterial({ color: 0x629c44 }));
  ap2.position.set(-4.36, 0.9, 3.45);
  applesGroup.add(ap1, ap2);
  houseGroup.add(applesGroup);

  const knivesGroup = new THREE.Group();
  knivesGroup.visible = false;
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.02), matMetal);
    blade.position.set(-4.3 + (i - 1) * 0.32, 1.55, 3.4);
    const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.03), matWoodDark);
    hilt.position.set(-4.3 + (i - 1) * 0.32, 1.75, 3.4);
    knivesGroup.add(blade, hilt);
  }
  houseGroup.add(knivesGroup);

  function buildChair(x, z, rotY) {
    const chair = new THREE.Group();
    chair.position.set(x, 0, z);
    chair.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), matWoodWarm);
    seat.position.set(0, 0.45, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.06), matWoodDark);
    back.position.set(0, 0.72, -0.2);
    [
      [-0.18, -0.18],
      [0.18, -0.18],
      [-0.18, 0.18],
      [0.18, 0.18],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.06), matWoodDark);
      leg.position.set(lx, 0.22, lz);
      chair.add(leg);
    });
    chair.add(seat, back);
    houseGroup.add(chair);
    colliders.push({ minX: x - 0.28, maxX: x + 0.28, minZ: z - 0.28, maxZ: z + 0.28 });
    return chair;
  }

  buildChair(-4.3, 2.52, 0);
  const anomalyChair = buildChair(-5.32, 3.4, Math.PI / 2);

  // --- 6. الممر (ساعة متحركة + صورة عائلية + مزهريات + علاقة + عيون خفية) ---
  const hallRunner = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.015, 11.4),
    new THREE.MeshLambertMaterial({ color: 0x7d372b })
  );
  hallRunner.position.set(0, 0.008, 0);
  hallRunner.receiveShadow = true;
  houseGroup.add(hallRunner);

  // ساعة الحائط المتحركة بعقارب حقيقية
  const hallClock = new THREE.Group();
  hallClock.position.set(-1.47, 2.08, 0.1);
  const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 12), matWoodDark);
  clockRim.rotation.z = Math.PI / 2;
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 12),
    new THREE.MeshBasicMaterial({ map: tex.clockDial })
  );
  clockFace.rotation.y = Math.PI / 2;
  clockFace.position.x = 0.034;

  const clockMinPivot = new THREE.Group();
  clockMinPivot.position.set(0.042, 0, 0);
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.18, 0.02), matBlack);
  minHand.position.y = 0.08;
  clockMinPivot.add(minHand);

  const clockHourPivot = new THREE.Group();
  clockHourPivot.position.set(0.046, 0, 0);
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.12, 0.025), matWoodDark);
  hourHand.position.y = 0.05;
  clockHourPivot.add(hourHand);

  hallClock.add(clockRim, clockFace, clockMinPivot, clockHourPivot);
  houseGroup.add(hallClock);

  // صورة عائلية على الجدار الغربي للممر
  const portraitArtMat = new THREE.MeshBasicMaterial({ map: tex.portraitNormal });
  addBox(0.05, 0.68, 0.56, -1.47, 1.82, -1.5, matWoodDark, { castShadow: false });
  const portraitPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.54), portraitArtMat);
  portraitPlane.rotation.y = Math.PI / 2;
  portraitPlane.position.set(-1.435, 1.82, -1.5);
  houseGroup.add(portraitPlane);

  // طاولة الممر + مرآة + مزهريات
  addBox(0.46, 0.78, 1.25, 1.25, 0.39, -0.4, matWoodWarm, { collide: true });
  addBox(0.05, 0.92, 0.72, 1.46, 1.75, -0.4, matWoodDark, { castShadow: false });
  const hallMirror = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.78),
    new THREE.MeshBasicMaterial({ map: tex.mirrorNormal })
  );
  hallMirror.rotation.y = -Math.PI / 2;
  hallMirror.position.set(1.425, 1.75, -0.4);
  houseGroup.add(hallMirror);

  function buildVase(zPos) {
    const g = new THREE.Group();
    g.position.set(1.24, 0.78, zPos);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.28, 8), matBrass);
    body.position.y = 0.14;
    const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1), matSofa);
    bloom.position.y = 0.33;
    g.add(body, bloom);
    return g;
  }
  const hallVaseMain = buildVase(-0.4);
  const hallVaseExtra1 = buildVase(-0.75);
  const hallVaseExtra2 = buildVase(-0.05);
  hallVaseExtra1.visible = false;
  hallVaseExtra2.visible = false;
  houseGroup.add(hallVaseMain, hallVaseExtra1, hallVaseExtra2);

  // علاقة معاطف + عيون تراقب مخفية للتغيير المرعب
  addBox(0.32, 0.06, 0.32, -1.18, 0.03, -6.5, matWoodDark, { collide: true });
  addBox(0.07, 1.65, 0.07, -1.18, 0.85, -6.5, matWoodDark);
  addBox(0.18, 0.55, 0.22, -1.14, 1.32, -6.5, matCurtain);
  const watchingEyes = new THREE.Group();
  watchingEyes.position.set(-1.18, 2.02, -6.5);
  watchingEyes.visible = false;
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.03), eyeMat);
  eyeL.position.set(0.08, 0, 0.12);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.03), eyeMat);
  eyeR.position.set(0.2, 0, 0.12);
  watchingEyes.add(eyeL, eyeR);
  houseGroup.add(watchingEyes);

  // --- 7. غرفة النوم ---
  const bedroomRug = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.02, 2.6),
    new THREE.MeshLambertMaterial({ map: tex.rug })
  );
  bedroomRug.position.set(4.5, 0.01, -3.5);
  bedroomRug.receiveShadow = true;
  houseGroup.add(bedroomRug);

  addBox(2.15, 0.34, 1.85, 6.82, 0.18, -3.5, matWoodDark, { collide: true });
  addBox(0.12, 1.15, 1.9, 7.85, 0.58, -3.5, matWoodDark);
  addBox(0.1, 0.65, 1.88, 5.75, 0.33, -3.5, matWoodDark);
  addBox(1.98, 0.22, 1.7, 6.78, 0.46, -3.5, matCream);
  addBox(1.36, 0.24, 1.72, 6.45, 0.48, -3.5, matBlanket);
  const bedPillow1 = addBox(0.34, 0.14, 0.58, 7.48, 0.62, -3.88, matPillow);
  const bedPillow2 = addBox(0.34, 0.14, 0.58, 7.48, 0.62, -3.12, matPillow);

  addBox(0.58, 0.52, 0.58, 7.55, 0.26, -5.0, matWoodWarm, { collide: true });
  const bedLampGroup = new THREE.Group();
  bedLampGroup.position.set(7.55, 0.52, -5.0);
  const bedLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.16, 8), matBrass);
  bedLampBase.position.y = 0.08;
  const bedLampShadeMat = new THREE.MeshBasicMaterial({ color: 0xffdf99 });
  const bedLampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.2, 8), bedLampShadeMat);
  bedLampShade.position.y = 0.25;
  bedLampGroup.add(bedLampBase, bedLampShade);
  houseGroup.add(bedLampGroup);

  addBox(1.7, 2.25, 0.68, 4.3, 1.125, -7.08, matWoodDark, { collide: true });
  addBox(0.03, 1.95, 0.02, 4.3, 1.12, -6.73, matCream);

  // ظل غامض في زاوية غرفة النوم (مخفي حتى يظهر في تغييره)
  const shadowFigure = new THREE.Group();
  shadowFigure.position.set(7.35, 0, -6.85);
  shadowFigure.visible = false;
  const figBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.75, 8), matBlack);
  figBody.position.y = 0.88;
  const figHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), matBlack);
  figHead.position.y = 1.92;
  const figEye1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.04), eyeMat);
  figEye1.position.set(-0.06, 1.94, 0.16);
  const figEye2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.04), eyeMat);
  figEye2.position.set(0.06, 1.94, 0.16);
  shadowFigure.add(figBody, figHead, figEye1, figEye2);
  houseGroup.add(shadowFigure);

  const bedroomWindowMat = new THREE.MeshBasicMaterial({ map: tex.windowGlow });
  const bedroomWindow = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.3), bedroomWindowMat);
  bedroomWindow.rotation.y = -Math.PI / 2;
  bedroomWindow.position.set(7.94, 1.78, -1.6);
  houseGroup.add(bedroomWindow);
  addBox(0.08, 0.08, 2.2, 7.88, 2.52, -1.6, matWoodDark, { castShadow: false });
  addBox(0.1, 1.65, 0.34, 7.88, 1.66, -2.52, matCurtain, { castShadow: false });
  addBox(0.1, 1.65, 0.34, 7.88, 1.66, -0.68, matCurtain, { castShadow: false });

  // --- 8. الحمام ---
  // حوض الاستحمام + الماء + بطة صفراء
  addBox(2.2, 0.56, 1.1, 6.6, 0.28, 1.8, matCream, { collide: true });
  const bathWaterMat = new THREE.MeshBasicMaterial({ color: 0x7ac7de });
  const bathWater = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.86), bathWaterMat);
  bathWater.rotation.x = -Math.PI / 2;
  bathWater.position.set(6.6, 0.57, 1.8);
  houseGroup.add(bathWater);

  const bathDuck = new THREE.Group();
  bathDuck.position.set(6.4, 0.57, 1.8);
  const duckBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.18), matPillow);
  duckBody.position.y = 0.05;
  const duckHead = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), matPillow);
  duckHead.position.set(0, 0.12, 0.06);
  const duckBeak = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.06), matSofa);
  duckBeak.position.set(0, 0.11, 0.12);
  bathDuck.add(duckBody, duckHead, duckBeak);
  houseGroup.add(bathDuck);

  // مغسلة الحمام + مرآة الحمام (تتغير إلى سوداء أو رسالة حمراء)
  addBox(0.95, 0.84, 0.55, 3.4, 0.42, 0.32, matCream, { collide: true });
  addBox(0.06, 0.2, 0.06, 3.4, 0.94, 0.2, matMetal);
  const bathMirrorMat = new THREE.MeshBasicMaterial({ map: tex.mirrorNormal });
  addBox(0.92, 0.96, 0.05, 3.4, 1.66, 0.04, matWoodDark, { castShadow: false });
  const bathMirror = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.82), bathMirrorMat);
  bathMirror.position.set(3.4, 1.66, 0.07);
  houseGroup.add(bathMirror);

  // مرحاض وحاملة مناشف
  addBox(0.54, 0.44, 0.65, 2.35, 0.22, 3.15, matCream, { collide: true });
  addBox(0.54, 0.45, 0.22, 2.35, 0.65, 3.38, matCream);
  addBox(0.85, 0.08, 0.15, 4.4, 1.2, 3.48, matMetal);
  addBox(0.6, 0.48, 0.12, 4.4, 0.95, 3.46, matSofa);

  // --- 9. غرفة المكتب والتخزين ---
  addBox(1.75, 0.07, 0.78, 5.0, 0.75, 6.95, matWoodWarm, { collide: true });
  addBox(0.1, 0.74, 0.7, 4.2, 0.37, 6.95, matWoodDark);
  addBox(0.1, 0.74, 0.7, 5.8, 0.37, 6.95, matWoodDark);

  // حاسوب مكتبي قديم (تغيير شاشة الخطأ)
  addBox(0.56, 0.46, 0.38, 4.75, 1.02, 7.05, matCream);
  const pcScreenMat = new THREE.MeshBasicMaterial({ map: tex.pcNormal });
  const pcScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.34), pcScreenMat);
  pcScreen.rotation.y = Math.PI;
  pcScreen.position.set(4.75, 1.03, 6.855);
  houseGroup.add(pcScreen);

  // الكرة الأرضية على المكتب
  const studyGlobe = new THREE.Group();
  studyGlobe.position.set(5.48, 0.79, 6.95);
  const globeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.08, 8), matWoodDark);
  globeBase.position.y = 0.04;
  const globeSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 8),
    new THREE.MeshLambertMaterial({ color: 0x4587ab })
  );
  globeSphere.position.y = 0.22;
  studyGlobe.add(globeBase, globeSphere);
  houseGroup.add(studyGlobe);

  const studyChair = buildChair(4.75, 6.08, Math.PI);

  // رفوف وصناديق التخزين
  addBox(0.68, 2.1, 1.8, 7.55, 1.05, 5.2, matWoodDark, { collide: true });
  addBox(0.46, 0.38, 0.5, 7.48, 0.65, 4.75, matPillow);
  addBox(0.46, 0.38, 0.5, 7.48, 1.35, 5.55, matCounter);

  // --- 10. الإضاءة والظلال الناعمة ---
  const hemiLight = new THREE.HemisphereLight(0xfff1d6, 0x6e4f38, 0.82);
  scene.add(hemiLight);

  const mainShadowLight = new THREE.DirectionalLight(0xffe5bd, 0.64);
  mainShadowLight.position.set(1.5, 8.5, -1.5);
  mainShadowLight.castShadow = true;
  mainShadowLight.shadow.mapSize.width = 512;
  mainShadowLight.shadow.mapSize.height = 512;
  mainShadowLight.shadow.camera.near = 1;
  mainShadowLight.shadow.camera.far = 22;
  mainShadowLight.shadow.camera.left = -9.5;
  mainShadowLight.shadow.camera.right = 9.5;
  mainShadowLight.shadow.camera.top = 9.5;
  mainShadowLight.shadow.camera.bottom = -9.5;
  mainShadowLight.shadow.bias = -0.002;
  scene.add(mainShadowLight);

  // مصباح الممر المعلق
  addBox(0.04, 0.38, 0.04, 0, WALL_HEIGHT - 0.19, 0, matWoodDark, { castShadow: false });
  const hallBulbMat = new THREE.MeshBasicMaterial({ color: 0xffdf9a });
  const hallFixture = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.22, 8), hallBulbMat);
  hallFixture.position.set(0, WALL_HEIGHT - 0.42, 0);
  houseGroup.add(hallFixture);

  const hallLight = new THREE.PointLight(0xffcf8b, 1.15, 12.5, 1.4);
  hallLight.position.set(0, 2.65, 0);
  scene.add(hallLight);

  const livingLight = new THREE.PointLight(0xffd296, 1.0, 10.5, 1.4);
  livingLight.position.set(-4.8, 2.75, -3.8);
  scene.add(livingLight);

  const kitchenLight = new THREE.PointLight(0xffe6bd, 1.05, 10.5, 1.4);
  kitchenLight.position.set(-4.8, 2.75, 3.6);
  scene.add(kitchenLight);

  const bedroomLight = new THREE.PointLight(0xffcf92, 1.0, 10.5, 1.4);
  bedroomLight.position.set(4.8, 2.75, -3.6);
  scene.add(bedroomLight);

  const bathLight = new THREE.PointLight(0xeef9ff, 0.95, 8.5, 1.4);
  bathLight.position.set(4.6, 2.75, 1.8);
  scene.add(bathLight);

  const studyLight = new THREE.PointLight(0xffdba8, 0.95, 8.5, 1.4);
  studyLight.position.set(4.8, 2.75, 5.6);
  scene.add(studyLight);

  const doorZones = {
    front: { minX: -0.95, maxX: 0.95, minZ: -7.6, maxZ: -6.55 },
    back: { minX: -0.95, maxX: 0.95, minZ: 6.55, maxZ: 7.6 },
  };

  return {
    colliders,
    doorZones,
    refs: {
      frontDoorPivot: frontDoor.doorPivot,
      backDoorPivot: backDoor.doorPivot,
      frontMat: frontDoor.mat,
      backMat: backDoor.mat,
      paintingGroup,
      paintingArtMat,
      paintingNormalTex: tex.paintingNormal,
      paintingAnomalyTex: tex.paintingAnomaly,
      tvScreenMat,
      tvNormalTex: tex.tvNormal,
      tvAnomalyTex: tex.tvAnomaly,
      stereoScreenMat,
      stereoNormalTex: tex.stereoNormal,
      stereoZalamaTex: tex.stereoZalama,
      stereoReel1,
      stereoReel2,
      ceilingFanGroup,
      fireEmberMat,
      coffeeMug,
      coffeeBook,
      livingPlant,
      plantLeavesMat,
      anomalyChair,
      cookingPot,
      knivesGroup,
      applesGroup,
      fridgeDoor,
      fridgeMagnets,
      kitchenWindowMat,
      bedroomWindowMat,
      windowGlowTex: tex.windowGlow,
      windowDarkTex: tex.windowDark,
      hallLight,
      hallBulbMat,
      hallClock,
      clockMinPivot,
      clockHourPivot,
      portraitArtMat,
      portraitNormalTex: tex.portraitNormal,
      portraitScaryTex: tex.portraitScary,
      hallVaseExtra1,
      hallVaseExtra2,
      watchingEyes,
      bedLampGroup,
      bedLampShadeMat,
      bedPillow1,
      bedPillow2,
      bedroomLight,
      shadowFigure,
      bathWaterMat,
      bathDuck,
      bathMirrorMat,
      mirrorNormalTex: tex.mirrorNormal,
      mirrorDarkTex: tex.mirrorDark,
      mirrorBloodyTex: tex.mirrorBloody,
      pcScreenMat,
      pcNormalTex: tex.pcNormal,
      pcErrorTex: tex.pcError,
      studyGlobe,
      studyChair,
    },
  };
}
