/**
 * Xiaomi Smart AI Mirror - Real-Time WebGL 3D Carousel Engine (v2.2)
 * Full-bleed desktop stage (mirrors framed on right, open white space on left),
 * responsive portrait/mobile camera distance so all 3 mirrors never clip,
 * metallic PBR reflections, and automatic 3D-to-2D compact HUD projection.
 */

(function () {
  'use strict';

  let scene, camera, renderer, carouselGroup;
  let isDragging = false;
  let dragDistance = 0;
  let startX = 0;
  let targetRotationY = 0;

  // Mirror geometry constants (shared with HUD 3D-to-2D projection)
  const MIRROR_WIDTH = 2.88;
  const MIRROR_HEIGHT = 2.22;
  const CORNER_RADIUS = 0.38;
  const RADIAL_OFFSET = 1.82;
  const CAROUSEL_Y = 0.24;

  window.__mirrorWasDragged = false;

  const EDITION_MATERIALS = [
    {
      id: 0,
      name: 'Glacial Silver',
      metalColor: 0xD9E0E8,
      metalness: 0.94,
      roughness: 0.22,
      clearcoat: 0.35,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.75,
      trimColor: 0xECEFF4
    },
    {
      id: 1,
      name: 'Luxury Rose Gold',
      metalColor: 0xDFA08F,
      metalness: 0.92,
      roughness: 0.24,
      clearcoat: 0.42,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.65,
      trimColor: 0xF0C5B8
    },
    {
      id: 2,
      name: 'Obsidian Titanium',
      metalColor: 0x282B32,
      metalness: 0.90,
      roughness: 0.26,
      clearcoat: 0.58,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.95,
      trimColor: 0x454A54
    }
  ];

  function createRoundedRectShape(width, height, radius) {
    const shape = new THREE.Shape();
    const x = -width / 2;
    const y = -height / 2;
    shape.moveTo(x, y + radius);
    shape.lineTo(x, y + height - radius);
    shape.quadraticCurveTo(x, y + height, x + radius, y + height);
    shape.lineTo(x + width - radius, y + height);
    shape.quadraticCurveTo(x + width, y + height, x + width, y + height - radius);
    shape.lineTo(x + width, y + radius);
    shape.quadraticCurveTo(x + width, y, x + width - radius, y);
    shape.lineTo(x + radius, y);
    shape.quadraticCurveTo(x, y, x, y + radius);
    return shape;
  }

  function createBrushedMetalTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#B8B8B8';
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y++) {
      const shade = 155 + Math.floor(Math.random() * 55);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 512, 1);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function createMirrorGlassTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const baseGrad = ctx.createRadialGradient(256, 235, 30, 256, 256, 330);
    baseGrad.addColorStop(0, '#1D222D');
    baseGrad.addColorStop(0.55, '#12161E');
    baseGrad.addColorStop(1, '#090B10');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate(-Math.PI / 5.2);

    const sheen1 = ctx.createLinearGradient(-260, 0, 260, 0);
    sheen1.addColorStop(0.0, 'rgba(255,255,255,0)');
    sheen1.addColorStop(0.32, 'rgba(255,255,255,0.03)');
    sheen1.addColorStop(0.42, 'rgba(255,255,255,0.11)');
    sheen1.addColorStop(0.49, 'rgba(255,255,255,0.03)');
    sheen1.addColorStop(0.64, 'rgba(255,255,255,0.06)');
    sheen1.addColorStop(0.70, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen1;
    ctx.fillRect(-360, -360, 720, 720);
    ctx.restore();

    const topGlow = ctx.createLinearGradient(0, 0, 0, 140);
    topGlow.addColorStop(0, 'rgba(255, 248, 236, 0.10)');
    topGlow.addColorStop(1, 'rgba(255, 248, 236, 0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, 512, 140);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createStudioEnvironment(renderer) {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0.00, '#F5F7FA');
    bg.addColorStop(0.18, '#B8C2CE');
    bg.addColorStop(0.38, '#363D4A');
    bg.addColorStop(0.50, '#1B2028');
    bg.addColorStop(0.62, '#3D4450');
    bg.addColorStop(0.80, '#B5BDC7');
    bg.addColorStop(1.00, '#ECEFF4');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 512);

    const drawSoftbox = (x, y, w, h, color, blur) => {
      ctx.save();
      ctx.filter = `blur(${blur}px)`;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    };

    drawSoftbox(140, 26, 260, 75, '#FFFFFF', 10);
    drawSoftbox(620, 26, 260, 75, '#FFF8EE', 10);
    drawSoftbox(70, 145, 58, 210, '#FFFFFF', 6);
    drawSoftbox(470, 155, 76, 190, '#F8FAFC', 8);
    drawSoftbox(890, 145, 58, 210, '#FFF5E8', 6);
    drawSoftbox(260, 180, 24, 150, 'rgba(255,255,255,0.75)', 4);
    drawSoftbox(720, 180, 24, 150, 'rgba(255,244,230,0.75)', 4);
    drawSoftbox(170, 195, 55, 130, '#0D1016', 6);
    drawSoftbox(790, 195, 55, 130, '#0D1016', 6);

    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.encoding = THREE.sRGBEncoding;

    const envMap = pmremGenerator.fromEquirectangular(texture).texture;
    texture.dispose();
    pmremGenerator.dispose();
    return envMap;
  }

  function createMirrorUnit(editionConfig, brushedTex, glassTex) {
    const mirrorGroup = new THREE.Group();

    const metalMat = new THREE.MeshPhysicalMaterial({
      color: editionConfig.metalColor,
      metalness: editionConfig.metalness,
      roughness: editionConfig.roughness,
      roughnessMap: brushedTex,
      bumpMap: brushedTex,
      bumpScale: 0.0035,
      clearcoat: editionConfig.clearcoat,
      clearcoatRoughness: editionConfig.clearcoatRoughness,
      envMapIntensity: editionConfig.envMapIntensity
    });

    const trimMat = new THREE.MeshPhysicalMaterial({
      color: editionConfig.trimColor,
      metalness: 0.98,
      roughness: 0.10,
      clearcoat: 0.6,
      clearcoatRoughness: 0.08,
      envMapIntensity: 2.0
    });

    const frameShape = createRoundedRectShape(MIRROR_WIDTH, MIRROR_HEIGHT, CORNER_RADIUS);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 7,
      steps: 1,
      bevelSize: 0.055,
      bevelThickness: 0.055
    });
    frameGeo.center();
    mirrorGroup.add(new THREE.Mesh(frameGeo, metalMat));

    const backShape = createRoundedRectShape(MIRROR_WIDTH * 0.97, MIRROR_HEIGHT * 0.97, CORNER_RADIUS * 0.95);
    const backGeo = new THREE.ExtrudeGeometry(backShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelSegments: 7,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.06
    });
    backGeo.center();
    const backMesh = new THREE.Mesh(backGeo, metalMat);
    backMesh.position.z = -0.10;
    mirrorGroup.add(backMesh);

    const rearRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.015, 16, 48), trimMat);
    rearRing.position.set(0, 0.05, -0.22);
    mirrorGroup.add(rearRing);

    const badgeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.018, 36), trimMat);
    badgeMesh.rotation.x = Math.PI / 2;
    badgeMesh.position.set(0, 0.05, -0.215);
    mirrorGroup.add(badgeMesh);

    const haloShape = createRoundedRectShape(MIRROR_WIDTH * 0.955, MIRROR_HEIGHT * 0.945, CORNER_RADIUS * 0.92);
    const haloHole = createRoundedRectShape(MIRROR_WIDTH * 0.895, MIRROR_HEIGHT * 0.880, CORNER_RADIUS * 0.84);
    haloShape.holes.push(haloHole);
    const haloMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(haloShape, 24),
      new THREE.MeshBasicMaterial({ color: 0xFFF7E8, toneMapped: false })
    );
    haloMesh.position.z = 0.126;
    mirrorGroup.add(haloMesh);

    const innerBezelShape = createRoundedRectShape(MIRROR_WIDTH * 0.896, MIRROR_HEIGHT * 0.882, CORNER_RADIUS * 0.84);
    const innerBezelHole = createRoundedRectShape(MIRROR_WIDTH * 0.878, MIRROR_HEIGHT * 0.860, CORNER_RADIUS * 0.81);
    innerBezelShape.holes.push(innerBezelHole);
    const innerBezelMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(innerBezelShape, 24),
      new THREE.MeshStandardMaterial({ color: 0x0B0D12, metalness: 0.6, roughness: 0.3 })
    );
    innerBezelMesh.position.z = 0.1275;
    mirrorGroup.add(innerBezelMesh);

    const glassShape = createRoundedRectShape(MIRROR_WIDTH * 0.88, MIRROR_HEIGHT * 0.862, CORNER_RADIUS * 0.81);
    const glassGeo = new THREE.ShapeGeometry(glassShape, 24);
    glassGeo.computeBoundingBox();
    const bb = glassGeo.boundingBox;
    const pos = glassGeo.attributes.position;
    const uvArr = new Float32Array(pos.count * 2);
    const spanX = bb.max.x - bb.min.x;
    const spanY = bb.max.y - bb.min.y;
    for (let i = 0; i < pos.count; i++) {
      uvArr[i * 2] = (pos.getX(i) - bb.min.x) / spanX;
      uvArr[i * 2 + 1] = (pos.getY(i) - bb.min.y) / spanY;
    }
    glassGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));

    const glassMat = new THREE.MeshPhysicalMaterial({
      map: glassTex,
      color: 0xFFFFFF,
      metalness: 0.72,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
      envMapIntensity: 1.35
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.z = 0.129;
    mirrorGroup.add(glassMesh);

    const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.105, 0.82, 36), metalMat);
    stemMesh.position.set(0, -(MIRROR_HEIGHT / 2 + 0.32), -0.02);
    mirrorGroup.add(stemMesh);

    const collarMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.155, 0.06, 36), trimMat);
    collarMesh.position.set(0, -(MIRROR_HEIGHT / 2 + 0.66), -0.02);
    mirrorGroup.add(collarMesh);

    const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.76, 0.10, 56), metalMat);
    baseMesh.position.set(0, -(MIRROR_HEIGHT / 2 + 0.72), -0.02);
    mirrorGroup.add(baseMesh);

    const baseRim = new THREE.Mesh(new THREE.TorusGeometry(0.755, 0.012, 12, 64), trimMat);
    baseRim.rotation.x = Math.PI / 2;
    baseRim.position.set(0, -(MIRROR_HEIGHT / 2 + 0.765), -0.02);
    mirrorGroup.add(baseRim);

    return mirrorGroup;
  }

  function createSoftShadowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(256, 256, 28, 256, 256, 240);
    gradient.addColorStop(0, 'rgba(15, 18, 24, 0.34)');
    gradient.addColorStop(0.35, 'rgba(15, 18, 24, 0.16)');
    gradient.addColorStop(0.7, 'rgba(15, 18, 24, 0.04)');
    gradient.addColorStop(1, 'rgba(15, 18, 24, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);
    return new THREE.CanvasTexture(canvas);
  }

  // Responsive camera framing:
  // - Desktop (>992px & landscape): full-bleed canvas, mirrors pushed cleanly to right half (x ~ 72%), open white left half for text/buttons.
  // - Phone & portrait tablet (<=992px or portrait): centered mirrors, camera pulled back so all 3 mirrors fit 100% inside screen width with zero clipping.
  function updateCameraFraming(width, height) {
    if (!camera) return;
    const aspect = width / Math.max(1, height);
    const isPortraitOrMobile = window.innerWidth <= 992 || height > width;
    const fovRad = THREE.MathUtils.degToRad(camera.fov);
    const tanHalfFov = Math.tan(fovRad / 2);

    if (isPortraitOrMobile) {
      // Ensure full 3-mirror horizontal span (~5.55 world units) fits inside viewport width
      const neededZForWidth = 2.85 / (tanHalfFov * aspect);
      const camZ = Math.max(7.2, Math.min(11.5, neededZForWidth));
      camera.position.set(0, -0.32, camZ);
      camera.lookAt(0, -0.06, 0);
    } else {
      // Desktop: full-bleed canvas, pull back enough for both full vertical height and right-half placement
      const neededZForHeight = 2.15 / tanHalfFov;
      const neededZForHalfWidth = 3.05 / (tanHalfFov * aspect * 0.55);
      const camZ = Math.max(6.75, neededZForHeight, neededZForHalfWidth);
      const visibleHalfW = camZ * tanHalfFov * aspect;
      // Shift camera left so mirrors (at world x = 0) sit gracefully on the right side (~72% screen X)
      const shiftX = visibleHalfW * 0.44;
      camera.position.set(-shiftX, -0.34, camZ);
      camera.lookAt(-shiftX, -0.05, 0);
    }
    camera.updateMatrixWorld();
  }

  function syncGlassOverlayBounds() {
    const container = document.getElementById('hero-3d-stage');
    const overlay = document.getElementById('mirror-glass-screen');
    if (!container || !overlay || !camera) return;

    camera.updateMatrixWorld();

    const glassZ = RADIAL_OFFSET + 0.129;
    const halfW = MIRROR_WIDTH * 0.405;
    const topY = CAROUSEL_Y + MIRROR_HEIGHT * 0.405;
    const bottomY = CAROUSEL_Y - MIRROR_HEIGHT * 0.375;

    const tl = new THREE.Vector3(-halfW, topY, glassZ).project(camera);
    const tr = new THREE.Vector3(halfW, topY, glassZ).project(camera);
    const bl = new THREE.Vector3(-halfW, bottomY, glassZ).project(camera);
    const br = new THREE.Vector3(halfW, bottomY, glassZ).project(camera);

    const w = container.clientWidth;
    const h = container.clientHeight;

    const leftPx = ((Math.max(tl.x, bl.x) + 1) / 2) * w;
    const rightPx = ((Math.min(tr.x, br.x) + 1) / 2) * w;
    const topPx = ((1 - Math.min(tl.y, tr.y)) / 2) * h;
    const bottomPx = ((1 - Math.max(bl.y, br.y)) / 2) * h;

    const boxW = Math.max(120, rightPx - leftPx);
    const boxH = Math.max(100, bottomPx - topPx);

    overlay.style.left = `${leftPx}px`;
    overlay.style.top = `${topPx}px`;
    overlay.style.width = `${boxW}px`;
    overlay.style.height = `${boxH}px`;
    overlay.style.transform = 'none';
    overlay.classList.toggle('compact-hud', boxW < 260);
  }

  function initThreeStage() {
    const container = document.getElementById('hero-3d-stage');
    if (!container) return;

    if (typeof THREE === 'undefined') {
      setTimeout(initThreeStage, 100);
      return;
    }

    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || 640;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xFFFFFF);

    camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    updateCameraFraming(width, height);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.id = 'three-canvas';

    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const wrapper = container.querySelector('.stage-render-wrapper');
    if (wrapper) {
      const fallbackImg = document.getElementById('stage-bg-image');
      if (fallbackImg) fallbackImg.style.display = 'none';
      const oldCanvas = wrapper.querySelector('#three-canvas');
      if (oldCanvas) oldCanvas.remove();
      wrapper.appendChild(renderer.domElement);
    }

    scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xD8DEE9, 0.55));

    const keyLight = new THREE.DirectionalLight(0xFFFFFF, 1.55);
    keyLight.position.set(4.5, 5.5, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xFFF3E2, 1.15);
    rimLight.position.set(-4.5, 3.2, -2.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xE8F0FE, 0.65);
    fillLight.position.set(-3.5, 1.5, 4.0);
    scene.add(fillLight);

    carouselGroup = new THREE.Group();
    carouselGroup.position.set(0, CAROUSEL_Y, 0);
    scene.add(carouselGroup);

    const shadowGeo = new THREE.PlaneGeometry(7.6, 7.6);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: createSoftShadowTexture(),
      transparent: true,
      depthWrite: false
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = CAROUSEL_Y - (MIRROR_HEIGHT / 2 + 0.79);
    scene.add(shadowMesh);

    const brushedTex = createBrushedMetalTexture();
    const glassTex = createMirrorGlassTexture();

    EDITION_MATERIALS.forEach((config, i) => {
      const angle = (i * 2 * Math.PI) / 3;
      const unit = createMirrorUnit(config, brushedTex, glassTex);

      unit.position.set(
        Math.sin(angle) * RADIAL_OFFSET,
        0,
        Math.cos(angle) * RADIAL_OFFSET
      );
      unit.rotation.y = angle;
      carouselGroup.add(unit);
    });

    syncGlassOverlayBounds();

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', (e) => {
      isDragging = true;
      dragDistance = 0;
      startX = e.clientX;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - startX;
      dragDistance += Math.abs(deltaX);
      startX = e.clientX;
      carouselGroup.rotation.y += deltaX * 0.006;
      targetRotationY = carouselGroup.rotation.y;
      syncActiveColorFromRotation();
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      window.__mirrorWasDragged = dragDistance > 6;
      if (window.__mirrorWasDragged) {
        setTimeout(() => { window.__mirrorWasDragged = false; }, 120);
      }
      snapToNearestEdition();
    });

    dom.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        dragDistance = 0;
        startX = e.touches[0].clientX;
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - startX;
      dragDistance += Math.abs(deltaX);
      startX = e.touches[0].clientX;
      carouselGroup.rotation.y += deltaX * 0.007;
      targetRotationY = carouselGroup.rotation.y;
      syncActiveColorFromRotation();
    }, { passive: true });

    window.addEventListener('touchend', () => {
      if (!isDragging) return;
      isDragging = false;
      window.__mirrorWasDragged = dragDistance > 6;
      if (window.__mirrorWasDragged) {
        setTimeout(() => { window.__mirrorWasDragged = false; }, 120);
      }
      snapToNearestEdition();
    });

    window.addEventListener('resize', onWindowResize);
    animate();
  }

  function onWindowResize() {
    const container = document.getElementById('hero-3d-stage');
    if (!container || !renderer || !camera) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    updateCameraFraming(width, height);
    renderer.setSize(width, height);
    syncGlassOverlayBounds();
  }

  function snapToNearestEdition() {
    const step = (2 * Math.PI) / 3;
    let norm = -carouselGroup.rotation.y % (2 * Math.PI);
    if (norm < 0) norm += 2 * Math.PI;
    const closestIdx = Math.round(norm / step) % 3;
    window.rotateMirrorToEdition(closestIdx);
  }

  function syncActiveColorFromRotation() {
    const step = (2 * Math.PI) / 3;
    let norm = -carouselGroup.rotation.y % (2 * Math.PI);
    if (norm < 0) norm += 2 * Math.PI;
    const idx = Math.round(norm / step) % 3;
    if (window.onMirrorRotated) {
      window.onMirrorRotated(idx, false);
    }
  }

  window.rotateMirrorToEdition = function (editionIndex) {
    if (!carouselGroup) return;
    const step = (2 * Math.PI) / 3;
    const desired = -editionIndex * step;
    const current = carouselGroup.rotation.y;
    const diff = ((desired - current) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
    targetRotationY = current + diff;

    if (window.onMirrorRotated) {
      window.onMirrorRotated(editionIndex, true);
    }
  };

  function animate() {
    requestAnimationFrame(animate);

    if (carouselGroup && !isDragging) {
      carouselGroup.rotation.y += (targetRotationY - carouselGroup.rotation.y) * 0.14;
    }

    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThreeStage);
  } else {
    initThreeStage();
  }
})();
