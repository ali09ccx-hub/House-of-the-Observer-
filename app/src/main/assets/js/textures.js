// مولّد خامات إجرائية محلية عالية التفاصيل بأسلوب PS1 (جميع الأبعاد مضاعفات 2)

function createPixelCanvas(w, h, drawFn) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  drawFn(ctx, w, h);
  return canvas;
}

function toPS1Texture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

export function createHouseTextures() {
  // 1. أرضية خشب بلوط دافئة (64x64)
  const woodCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#8a5934";
    ctx.fillRect(0, 0, w, h);
    const shades = ["#96633c", "#845431", "#8e5c37", "#7d4e2d"];
    for (let i = 0; i < 4; i++) {
      const y = i * 16;
      ctx.fillStyle = shades[i];
      ctx.fillRect(0, y, w, 15);
      ctx.fillStyle = "rgba(65, 36, 16, 0.25)";
      ctx.fillRect(0, y + 4, w, 1);
      ctx.fillRect(0, y + 10, w, 1);
      ctx.fillStyle = "rgba(255, 222, 175, 0.1)";
      ctx.fillRect(0, y + 2, w, 2);
      const jointX = (i * 21 + 10) % w;
      ctx.fillStyle = "#4d2e18";
      ctx.fillRect(0, y + 15, w, 1);
      ctx.fillRect(jointX, y, 1, 16);
      ctx.fillStyle = "#623a1e";
      ctx.fillRect((jointX + 18) % (w - 4), y + 6, 3, 2);
    }
  });

  // 2. بلاط المطبخ الدافئ (64x64)
  const kitchenTileCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    const s = 32;
    for (let y = 0; y < h; y += s) {
      for (let x = 0; x < w; x += s) {
        const alt = ((x / s) + (y / s)) % 2 === 0;
        ctx.fillStyle = alt ? "#e5d8c5" : "#c7966f";
        ctx.fillRect(x, y, s, s);
        ctx.fillStyle = alt ? "#efe5d5" : "#d3a47d";
        ctx.fillRect(x + 3, y + 3, s - 6, s - 6);
        ctx.strokeStyle = "#87715c";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, s - 2, s - 2);
      }
    }
  });

  // 3. بلاط الحمام الأزرق والأبيض (64x64)
  const bathTileCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    const s = 16;
    for (let y = 0; y < h; y += s) {
      for (let x = 0; x < w; x += s) {
        const alt = ((x / s) + (y / s)) % 2 === 0;
        ctx.fillStyle = alt ? "#dcebf0" : "#b8d6e0";
        ctx.fillRect(x, y, s, s);
        ctx.strokeStyle = "#8daab5";
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
      }
    }
  });

  // 4. جدران بكسوة خشبية دافئة (64x64)
  const wallCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#ecdcc7";
    ctx.fillRect(0, 0, w, 42);
    for (let y = 0; y < 40; y += 4) {
      for (let x = 0; x < w; x += 4) {
        if ((x * 7 + y * 13) % 13 === 0) {
          ctx.fillStyle = "rgba(165, 132, 96, 0.12)";
          ctx.fillRect(x, y, 4, 4);
        }
      }
    }
    ctx.fillStyle = "#a6754e";
    ctx.fillRect(0, 40, w, 3);
    ctx.fillStyle = "#c29c74";
    ctx.fillRect(0, 43, w, 15);
    for (let x = 2; x < w; x += 16) {
      ctx.fillStyle = "#ad855d";
      ctx.fillRect(x, 45, 12, 11);
      ctx.fillStyle = "#d4b08a";
      ctx.fillRect(x + 1, 46, 10, 9);
    }
    ctx.fillStyle = "#623d22";
    ctx.fillRect(0, 58, w, 6);
    ctx.fillStyle = "#835432";
    ctx.fillRect(0, 58, w, 2);
  });

  // 5. طوب المدفأة (64x64)
  const brickCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#c4b6a6";
    ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < 4; row++) {
      const y = row * 16;
      const offset = (row % 2) * 16;
      for (let col = -1; col < 3; col++) {
        const x = col * 32 + offset;
        ctx.fillStyle = (row + col) % 2 === 0 ? "#9c4733" : "#873927";
        ctx.fillRect(x + 1, y + 1, 30, 14);
        ctx.fillStyle = "rgba(255, 196, 150, 0.14)";
        ctx.fillRect(x + 2, y + 2, 28, 3);
      }
    }
  });

  // 6. سجادة مزخرفة (64x64)
  const rugCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#8c372a";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#e3b567";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.strokeStyle = "#521d15";
    ctx.lineWidth = 2;
    ctx.strokeRect(9, 9, w - 18, h - 18);
    ctx.fillStyle = "#e3b567";
    ctx.beginPath();
    ctx.moveTo(32, 18);
    ctx.lineTo(46, 32);
    ctx.lineTo(32, 46);
    ctx.lineTo(18, 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#3a5a68";
    ctx.fillRect(28, 28, 8, 8);
  });

  // 7. لوحة غرفة الجلوس الطبيعية والغريبة (128x64)
  const paintingNormalCanvas = createPixelCanvas(128, 64, (ctx, w, h) => {
    ctx.fillStyle = "#f4b975";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#e58e52";
    ctx.fillRect(0, 0, w, 24);
    ctx.fillStyle = "#ffe699";
    ctx.beginPath();
    ctx.arc(92, 22, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6b7d47";
    ctx.fillRect(0, 38, w, 26);
    ctx.fillStyle = "#4d5e32";
    ctx.fillRect(0, 46, w, 18);
    ctx.fillStyle = "#f2e2ce";
    ctx.fillRect(28, 30, 24, 14);
    ctx.fillStyle = "#9e3f2d";
    ctx.beginPath();
    ctx.moveTo(24, 30);
    ctx.lineTo(40, 19);
    ctx.lineTo(56, 30);
    ctx.closePath();
    ctx.fill();
  });

  const paintingAnomalyCanvas = createPixelCanvas(128, 64, (ctx, w, h) => {
    ctx.fillStyle = "#261224";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#d93434";
    ctx.beginPath();
    ctx.arc(64, 28, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#160a13";
    ctx.beginPath();
    ctx.arc(64, 28, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#190e16";
    ctx.fillRect(0, 44, w, 20);
  });

  // 8. صورة عائلية في الممر (64x64)
  const portraitNormalCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#d9c2a3";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#563d2d";
    ctx.fillRect(16, 34, 32, 30);
    ctx.fillStyle = "#e8be9e";
    ctx.beginPath();
    ctx.arc(32, 24, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b1d14";
    ctx.fillRect(27, 22, 2, 2);
    ctx.fillRect(35, 22, 2, 2);
    ctx.fillStyle = "#a85a4c";
    ctx.fillRect(29, 28, 6, 2);
  });

  const portraitScaryCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#1c1518";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#080608";
    ctx.fillRect(14, 30, 36, 34);
    ctx.fillStyle = "#c9bfb8";
    ctx.beginPath();
    ctx.arc(32, 23, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#080608";
    ctx.fillRect(25, 19, 5, 6);
    ctx.fillRect(34, 19, 5, 6);
    ctx.fillRect(28, 29, 8, 4);
  });

  // 9. الأبواب (64x128)
  function drawDoorTexture(base, panel, trim, accent) {
    return createPixelCanvas(64, 128, (ctx, w, h) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = trim;
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      [
        [9, 10, 20, 44],
        [35, 10, 20, 44],
        [9, 64, 20, 52],
        [35, 64, 20, 52],
      ].forEach(([rx, ry, rw, rh]) => {
        ctx.fillStyle = panel;
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(rx, ry, rw, rh);
      });
    });
  }

  // 10. شاشة التلفاز والحاسوب (64x64)
  const tvNormalCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#344e59";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#5f8c96";
    ctx.fillRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = "#88b6bd";
    ctx.fillRect(10, 16, 44, 20);
    ctx.fillStyle = "#d9e8e6";
    ctx.fillRect(20, 24, 24, 4);
  });

  const tvAnomalyCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 4) {
        const v = (x * 19 + y * 37) % 100;
        ctx.fillStyle = v > 50 ? "#e8e8e8" : v > 22 ? "#424242" : "#111";
        ctx.fillRect(x, y, 4, 2);
      }
    }
    ctx.fillStyle = "#e63946";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.fillRect(w / 2 - 2, h / 2 - 6, 4, 12);
  });

  const pcNormalCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#1d4b6e";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#dfe8f0";
    ctx.fillRect(8, 10, 48, 34);
    ctx.fillStyle = "#4f86b5";
    ctx.fillRect(8, 10, 48, 8);
    ctx.fillStyle = "#2b3945";
    ctx.fillRect(12, 22, 34, 4);
    ctx.fillRect(12, 30, 26, 4);
    ctx.fillStyle = "#c9d4de";
    ctx.fillRect(0, 54, w, 10);
  });

  const pcErrorCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#082994";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(16, 14, 32, 6);
    ctx.fillStyle = "#ff4d4d";
    ctx.fillRect(20, 28, 8, 8);
    ctx.fillRect(36, 28, 8, 8);
    ctx.fillRect(22, 44, 20, 4);
  });

  // 11. شاشة جهاز الأغاني (128x64)
  const stereoNormalCanvas = createPixelCanvas(128, 64, (ctx, w, h) => {
    ctx.fillStyle = "#132924";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#48b89a";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.fillStyle = "#7ff5d4";
    ctx.font = "bold 18px Tahoma, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("♪ موسيقى هادئة", w / 2, 28);
    ctx.fillStyle = "#48b89a";
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(18 + i * 12, 42, 8, 12);
    }
  });

  const stereoZalamaCanvas = createPixelCanvas(128, 64, (ctx, w, h) => {
    ctx.fillStyle = "#3b1010";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#ff5b4d";
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 20px Tahoma, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("♪ شريط: زلمة!", w / 2, 29);
    ctx.fillStyle = "#ff5b4d";
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(18 + i * 12, 38, 8, 18);
    }
  });

  // 12. أرفف الكتب (64x64)
  const booksCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#3d2514";
    ctx.fillRect(0, 0, w, h);
    const colors = ["#b84335", "#3b6e8c", "#d9a441", "#4b7d4e", "#8c4a6e", "#c96f3b"];
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = shelf * 21 + 2;
      let bx = 3;
      let ci = shelf * 2;
      while (bx < w - 6) {
        const bw = 4 + ((bx + shelf) % 3);
        const bh = 13 + ((bx * 3 + shelf) % 4);
        ctx.fillStyle = colors[ci % colors.length];
        ctx.fillRect(bx, sy + (17 - bh), bw, bh);
        bx += bw + 1;
        ci++;
      }
      ctx.fillStyle = "#6e4425";
      ctx.fillRect(0, sy + 17, w, 3);
    }
  });

  // 13. قرص الساعة بدون عقارب (العقارب ثلاثية الأبعاد متحركة) (64x64)
  const clockDialCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#5c3820";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#f7eedd";
    ctx.beginPath();
    ctx.arc(32, 32, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3b2313";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#2b1c12";
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      ctx.fillRect(32 + Math.cos(ang) * 21 - 1.5, 32 + Math.sin(ang) * 21 - 1.5, 3, 3);
    }
  });

  // 14. نوافذ نهارية وليلية (64x64)
  const windowNormalCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#ffe8b3");
    grad.addColorStop(0.65, "#f7b96d");
    grad.addColorStop(1, "#7b8c58");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#5d6e43";
    ctx.fillRect(0, 44, w, 20);
    ctx.strokeStyle = "#5b3920";
    ctx.lineWidth = 6;
    ctx.strokeRect(0, 0, w, h);
    ctx.fillStyle = "#5b3920";
    ctx.fillRect(w / 2 - 2, 0, 4, h);
    ctx.fillRect(0, h / 2 - 2, w, 4);
  });

  const windowDarkCanvas = createPixelCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = "#090c17";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#cfd8ff";
    ctx.fillRect(14, 14, 2, 2);
    ctx.fillRect(48, 22, 2, 2);
    ctx.fillRect(22, 46, 2, 2);
    ctx.fillStyle = "#e8efff";
    ctx.beginPath();
    ctx.arc(44, 18, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#090c17";
    ctx.beginPath();
    ctx.arc(46, 17, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3a281c";
    ctx.lineWidth = 6;
    ctx.strokeRect(0, 0, w, h);
    ctx.fillStyle = "#3a281c";
    ctx.fillRect(w / 2 - 2, 0, 4, h);
    ctx.fillRect(0, h / 2 - 2, w, 4);
  });

  // 15. مرآة الحمام (عادية / معتمة / رسالة حمراء) (128x128)
  const mirrorNormalCanvas = createPixelCanvas(128, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#cfe3eb");
    g.addColorStop(0.5, "#adc7d1");
    g.addColorStop(1, "#dbe9ef");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillRect(16, 16, 14, 70);
    ctx.fillRect(36, 20, 6, 52);
  });

  const mirrorDarkCanvas = createPixelCanvas(128, 128, (ctx) => {
    ctx.fillStyle = "#0a0a0d";
    ctx.fillRect(0, 0, 128, 128);
  });

  const mirrorBloodyCanvas = createPixelCanvas(128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#b0c6cf";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#a31414";
    ctx.font = "bold 24px Tahoma, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("انظر خلفك", w / 2, 66);
  });

  // 16. لافتتا البابين (256x64 — مضاعفات 2)
  const frontSignCanvas = createPixelCanvas(256, 64, (ctx, w, h) => {
    ctx.fillStyle = "#2b1e14";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#f4a261";
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = "#ffe8c8";
    ctx.font = "bold 24px Tahoma, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("الباب الأمامي", w / 2, 23);
    ctx.fillStyle = "#9ee09e";
    ctx.font = "14px Tahoma, sans-serif";
    ctx.fillText("إذا كان البيت طبيعياً", w / 2, 47);
  });

  const backSignCanvas = createPixelCanvas(256, 64, (ctx, w, h) => {
    ctx.fillStyle = "#1f242b";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#e76f51";
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.fillStyle = "#ffe8c8";
    ctx.font = "bold 24px Tahoma, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("الباب الخلفي", w / 2, 23);
    ctx.fillStyle = "#f4a261";
    ctx.font = "14px Tahoma, sans-serif";
    ctx.fillText("إذا لاحظت تغييراً", w / 2, 47);
  });

  return {
    floorWood: toPS1Texture(woodCanvas, 5, 5),
    hallWood: toPS1Texture(woodCanvas, 2, 7),
    kitchenTile: toPS1Texture(kitchenTileCanvas, 4, 5),
    bathTile: toPS1Texture(bathTileCanvas, 4, 3),
    wallPlaster: toPS1Texture(wallCanvas, 4, 1),
    brick: toPS1Texture(brickCanvas, 2, 2),
    rug: toPS1Texture(rugCanvas, 1, 1),
    paintingNormal: toPS1Texture(paintingNormalCanvas, 1, 1),
    paintingAnomaly: toPS1Texture(paintingAnomalyCanvas, 1, 1),
    portraitNormal: toPS1Texture(portraitNormalCanvas, 1, 1),
    portraitScary: toPS1Texture(portraitScaryCanvas, 1, 1),
    frontDoor: toPS1Texture(drawDoorTexture("#7d4a26", "#663a1b", "#472711", "#965e36"), 1, 1),
    backDoor: toPS1Texture(drawDoorTexture("#384f59", "#2a3c45", "#1c282e", "#4d6b78"), 1, 1),
    tvNormal: toPS1Texture(tvNormalCanvas, 1, 1),
    tvAnomaly: toPS1Texture(tvAnomalyCanvas, 1, 1),
    pcNormal: toPS1Texture(pcNormalCanvas, 1, 1),
    pcError: toPS1Texture(pcErrorCanvas, 1, 1),
    stereoNormal: toPS1Texture(stereoNormalCanvas, 1, 1),
    stereoZalama: toPS1Texture(stereoZalamaCanvas, 1, 1),
    bookshelf: toPS1Texture(booksCanvas, 1, 1),
    clockDial: toPS1Texture(clockDialCanvas, 1, 1),
    windowGlow: toPS1Texture(windowNormalCanvas, 1, 1),
    windowDark: toPS1Texture(windowDarkCanvas, 1, 1),
    mirrorNormal: toPS1Texture(mirrorNormalCanvas, 1, 1),
    mirrorDark: toPS1Texture(mirrorDarkCanvas, 1, 1),
    mirrorBloody: toPS1Texture(mirrorBloodyCanvas, 1, 1),
    frontSign: toPS1Texture(frontSignCanvas, 1, 1),
    backSign: toPS1Texture(backSignCanvas, 1, 1),
  };
}
