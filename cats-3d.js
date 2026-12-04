import * as THREE from "three";

const stageEl = document.getElementById("cat-stage");
const canvasHost = document.getElementById("cats-3d-host");
const whiteBubble = document.getElementById("sad-bubble");
const blackBubble = document.getElementById("mock-bubble");
const redInkPrompt = document.getElementById("red-ink-prompt");
const mockPrompt = document.getElementById("mock-prompt");

if (stageEl && canvasHost) {
  // 1. Scene, Camera, Transparent WebGLRenderer
  const scene = new THREE.Scene();

  const getSize = () => ({
    width: Math.max(280, canvasHost.clientWidth || 436),
    height: Math.max(200, canvasHost.clientHeight || 220),
  });

  const initSize = getSize();
  const camera = new THREE.PerspectiveCamera(36, initSize.width / initSize.height, 0.1, 100);
  camera.position.set(0, 2.05, 6.9);
  camera.lookAt(0, 0.78, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(initSize.width, initSize.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  canvasHost.appendChild(renderer.domElement);

  // 2. Studio Lighting (warm key, cool pond rim, soft fill)
  const hemiLight = new THREE.HemisphereLight(0xf6f9ff, 0x8da6bd, 1.05);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
  keyLight.position.set(4, 7, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7aa2ff, 1.15);
  rimLight.position.set(-5, 4, -4);
  scene.add(rimLight);

  const warmBounce = new THREE.PointLight(0xffb3c6, 0.75, 12);
  warmBounce.position.set(0, 1.2, 3.5);
  scene.add(warmBounce);

  // Transparent shadow-receiving floor so cats sit naturally on the card
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.ShadowMaterial({ opacity: 0.16 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = 0;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  // 3. Procedural Articulated 3D Cat Builder
  function createStylizedCat({ coatColor, innerEarColor, eyeColor, noseColor, isBlack }) {
    const root = new THREE.Group();

    const furMat = new THREE.MeshPhysicalMaterial({
      color: coatColor,
      roughness: 0.42,
      metalness: 0.02,
      sheen: 0.85,
      sheenRoughness: 0.55,
      sheenColor: isBlack ? 0x5c6b99 : 0xffffff,
    });

    const darkMat = new THREE.MeshStandardMaterial({ color: 0x14161f, roughness: 0.2 });
    const eyeMat = new THREE.MeshPhysicalMaterial({
      color: eyeColor,
      roughness: 0.12,
      clearcoat: 1.0,
      emissive: eyeColor,
      emissiveIntensity: 0.18,
    });
    const earInnerMat = new THREE.MeshStandardMaterial({ color: innerEarColor, roughness: 0.5 });
    const noseMat = new THREE.MeshStandardMaterial({ color: noseColor, roughness: 0.35 });

    // Spine / Torso Pivot
    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = 0.65;
    root.add(bodyPivot);

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 32), furMat);
    torso.scale.set(0.95, 1.15, 0.9);
    torso.castShadow = true;
    torso.receiveShadow = true;
    bodyPivot.add(torso);

    // Paws (planted on floor for resistance look)
    const pawGeo = new THREE.SphereGeometry(0.18, 20, 20);
    const pawFL = new THREE.Mesh(pawGeo, furMat);
    pawFL.scale.set(1, 0.65, 1.3);
    pawFL.position.set(-0.26, 0.11, 0.42);
    pawFL.castShadow = true;

    const pawFR = pawFL.clone();
    pawFR.position.x = 0.26;
    root.add(pawFL, pawFR);

    // Head Group
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.82, 0.12);
    bodyPivot.add(headPivot);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.54, 32, 32), furMat);
    head.scale.set(1.08, 0.96, 0.98);
    head.castShadow = true;
    headPivot.add(head);

    // Cheeks
    const cheekGeo = new THREE.SphereGeometry(0.22, 20, 20);
    const cheekL = new THREE.Mesh(cheekGeo, furMat);
    cheekL.position.set(-0.22, -0.1, 0.4);
    const cheekR = cheekL.clone();
    cheekR.position.x = 0.22;
    headPivot.add(cheekL, cheekR);

    // Nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), noseMat);
    nose.scale.set(1.2, 0.85, 0.8);
    nose.position.set(0, -0.04, 0.53);
    headPivot.add(nose);

    // Eyes + Pupils + Angry Eyelids
    function makeEye(side) {
      const g = new THREE.Group();
      g.position.set(side * 0.22, 0.08, 0.46);
      const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 24), eyeMat);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), darkMat);
      pupil.scale.set(0.65, 1.25, 0.5);
      pupil.position.z = 0.095;

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.08), furMat);
      brow.position.set(0, 0.11, 0.06);
      brow.visible = false;

      g.add(eyeball, pupil, brow);
      return { group: g, brow };
    }

    const eyeL = makeEye(-1);
    const eyeR = makeEye(1);
    headPivot.add(eyeL.group, eyeR.group);

    // Articulated Ears
    function makeEar(side) {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.34, 0.38, 0);
      earPivot.rotation.z = -side * 0.26;

      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.46, 24), furMat);
      outer.position.y = 0.2;
      outer.castShadow = true;

      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 20), earInnerMat);
      inner.position.set(0, 0.18, 0.06);

      earPivot.add(outer, inner);
      return earPivot;
    }

    const earL = makeEar(-1);
    const earR = makeEar(1);
    headPivot.add(earL, earR);

    // Articulated Multi-Segment Tail
    const tailBase = new THREE.Group();
    tailBase.position.set(0, -0.25, -0.5);
    bodyPivot.add(tailBase);

    const tailSegments = [];
    let parentSeg = tailBase;
    for (let i = 0; i < 5; i++) {
      const segPivot = new THREE.Group();
      segPivot.position.y = i === 0 ? 0 : 0.24;
      const radius = 0.085 * (1 - i * 0.11);
      const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, 0.2, 8, 16), furMat);
      mesh.position.y = 0.12;
      mesh.castShadow = true;
      segPivot.add(mesh);
      parentSeg.add(segPivot);
      tailSegments.push(segPivot);
      parentSeg = segPivot;
    }

    return {
      root,
      bodyPivot,
      headPivot,
      earL,
      earR,
      eyeL,
      eyeR,
      pawFL,
      pawFR,
      tailBase,
      tailSegments,
    };
  }

  const whiteCat = createStylizedCat({
    coatColor: 0xffffff,
    innerEarColor: 0xffb3c6,
    eyeColor: 0x3a86ff,
    noseColor: 0xff8fa3,
    isBlack: false,
  });
  whiteCat.root.position.set(-1.35, 0, 0.2);
  scene.add(whiteCat.root);

  const blackCat = createStylizedCat({
    coatColor: 0x1d202d,
    innerEarColor: 0x4a4e69,
    eyeColor: 0xffbe0b,
    noseColor: 0x3b3f54,
    isBlack: true,
  });
  blackCat.root.position.set(1.45, 0, -0.15);
  blackCat.root.rotation.y = -0.35;
  scene.add(blackCat.root);

  // 4. Interaction, Spring Physics & State Machine
  const state = {
    whitePos: new THREE.Vector3(-1.35, 0, 0.2),
    whiteVel: new THREE.Vector3(),
    whiteHome: new THREE.Vector3(-1.35, 0, 0.2),
    anger: 0,
    whiteMode: "idle", // idle | resisting | angry | rejected | happy
    blackMode: "idle", // idle | laughing
    modeUntil: 0,
    blackUntil: 0,
    isFinalHeartbreak: false,
  };

  const pushTaunts = [
    "Pushed around again?!",
    "Look at those tiny paws slipping!",
    "All puff, zero traction!",
    "Even the cursor owns you!",
  ];

  function popBubble(bubbleEl, textEl, text) {
    if (!bubbleEl || !textEl) return;
    textEl.textContent = text;
    bubbleEl.classList.remove("speech-bubble--pop");
    void bubbleEl.offsetWidth;
    bubbleEl.classList.add("speech-bubble--pop");
  }

  function triggerBlackMock(text) {
    state.blackMode = "laughing";
    state.blackUntil = performance.now() + 2400;
    popBubble(blackBubble, mockPrompt, text);
  }

  // Raycast cursor onto ground plane for real 3D pushing inside the stage
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-99, -99);
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.65);
  const cursorWorld = new THREE.Vector3(99, 0.65, 99);

  canvasHost.addEventListener("pointermove", (e) => {
    const rect = canvasHost.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    raycaster.ray.intersectPlane(groundPlane, cursorWorld);
  });

  canvasHost.addEventListener("pointerleave", () => {
    cursorWorld.set(99, 0.65, 99);
  });

  function resizeRenderer() {
    if (stageEl.hidden) return;
    const { width, height } = getSize();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  window.addEventListener("resize", resizeRenderer);

  // Public API for script.js
  window.pondCats3D = {
    onReject(count, whiteText, blackText, isFinal = false) {
      resizeRenderer();
      state.whiteMode = "rejected";
      state.isFinalHeartbreak = isFinal;
      state.modeUntil = performance.now() + (isFinal ? 999999 : 2600);
      state.whiteVel.x -= 0.08;
      state.whiteVel.z -= 0.05;
      popBubble(whiteBubble, redInkPrompt, whiteText);

      if (isFinal) {
        state.blackMode = "idle";
        popBubble(blackBubble, mockPrompt, blackText);
      } else {
        triggerBlackMock(blackText);
      }
    },
    onAccept() {
      state.whiteMode = "happy";
      state.modeUntil = performance.now() + 1200;
    },
    resize: resizeRenderer,
  };

  // 5. 60 FPS Animation & Physics Loop
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (stageEl.hidden) return;

    const t = clock.getElapsedTime();
    const now = performance.now();

    // Check cursor proximity to White Cat
    const toCat = new THREE.Vector3().subVectors(state.whitePos, cursorWorld);
    toCat.y = 0;
    const dist = toCat.length();
    const pushRadius = 1.45;

    if (dist < pushRadius && dist > 0.001 && !state.isFinalHeartbreak) {
      const pushDir = toCat.clone().normalize();
      const strength = (pushRadius - dist) / pushRadius;

      state.whiteVel.addScaledVector(pushDir, strength * 0.022);
      state.anger = Math.min(100, state.anger + strength * 2.4);

      if (state.anger > 52) {
        if (state.whiteMode !== "angry") {
          popBubble(whiteBubble, redInkPrompt, "STOP PUSHING ME!");
          const taunt = pushTaunts[Math.floor(Math.random() * pushTaunts.length)];
          triggerBlackMock(taunt);
        }
        state.whiteMode = "angry";
        state.modeUntil = now + 1500;
      } else if (state.whiteMode !== "angry") {
        state.whiteMode = "resisting";
        state.modeUntil = now + 400;
      }
    } else {
      state.anger = Math.max(0, state.anger - 0.45);
      if (now > state.modeUntil && state.whiteMode !== "idle" && !state.isFinalHeartbreak) {
        state.whiteMode = "idle";
      }
    }

    if (now > state.blackUntil) {
      state.blackMode = "idle";
    }

    // Spring-back force toward White Cat's home spot
    const springForce = new THREE.Vector3()
      .subVectors(state.whiteHome, state.whitePos)
      .multiplyScalar(0.045);
    state.whiteVel.add(springForce);
    state.whiteVel.multiplyScalar(0.82);
    state.whitePos.add(state.whiteVel);
    whiteCat.root.position.copy(state.whitePos);

    // --- WHITE CAT PROCEDURAL POSE ---
    const isAngry = state.whiteMode === "angry";
    const isResisting = state.whiteMode === "resisting";
    const isRejected = state.whiteMode === "rejected";
    const isHappy = state.whiteMode === "happy";

    const targetLeanZ = isResisting || isAngry ? -state.whiteVel.x * 4.5 : 0;
    const targetLeanX = isRejected
      ? 0.35
      : isResisting || isAngry
        ? -0.18
        : Math.sin(t * 2.2) * 0.03;

    whiteCat.bodyPivot.rotation.z = THREE.MathUtils.lerp(
      whiteCat.bodyPivot.rotation.z,
      targetLeanZ,
      0.18
    );
    whiteCat.bodyPivot.rotation.x = THREE.MathUtils.lerp(
      whiteCat.bodyPivot.rotation.x,
      targetLeanX,
      0.15
    );
    whiteCat.bodyPivot.position.y = isHappy
      ? 0.65 + Math.abs(Math.sin(t * 10)) * 0.2
      : 0.65;

    const puffScale = isAngry ? 1.09 + Math.sin(t * 48) * 0.025 : 1.0;
    whiteCat.bodyPivot.scale.lerp(
      new THREE.Vector3(puffScale, isRejected ? 0.9 : puffScale, puffScale),
      0.18
    );

    const earFlatten = isAngry ? 0.85 : isRejected ? 1.05 : 0.26;
    whiteCat.earL.rotation.z = THREE.MathUtils.lerp(whiteCat.earL.rotation.z, earFlatten, 0.2);
    whiteCat.earR.rotation.z = THREE.MathUtils.lerp(whiteCat.earR.rotation.z, -earFlatten, 0.2);

    whiteCat.eyeL.brow.visible = isAngry;
    whiteCat.eyeR.brow.visible = isAngry;
    whiteCat.eyeL.brow.rotation.z = -0.32;
    whiteCat.eyeR.brow.rotation.z = 0.32;

    if (isRejected) {
      whiteCat.headPivot.rotation.x = THREE.MathUtils.lerp(whiteCat.headPivot.rotation.x, 0.38, 0.12);
      whiteCat.headPivot.rotation.y = THREE.MathUtils.lerp(whiteCat.headPivot.rotation.y, -0.35, 0.12);
    } else {
      const lookX = THREE.MathUtils.clamp((cursorWorld.x - state.whitePos.x) * 0.25, -0.5, 0.5);
      whiteCat.headPivot.rotation.y = THREE.MathUtils.lerp(whiteCat.headPivot.rotation.y, lookX, 0.12);
      whiteCat.headPivot.rotation.x = THREE.MathUtils.lerp(
        whiteCat.headPivot.rotation.x,
        isAngry ? 0.15 : 0,
        0.12
      );
    }

    const tailSpeed = isAngry ? 14 : 2.5;
    const tailAmp = isAngry ? 0.35 : isRejected ? 0.04 : 0.14;
    whiteCat.tailSegments.forEach((seg, idx) => {
      seg.rotation.z = Math.sin(t * tailSpeed - idx * 0.6) * tailAmp;
      seg.rotation.x = isRejected ? -0.25 : 0.18;
    });

    // --- BLACK CAT PROCEDURAL POSE (MOCKING & WATCHING) ---
    const isLaughing = state.blackMode === "laughing";
    blackCat.headPivot.rotation.y = THREE.MathUtils.lerp(
      blackCat.headPivot.rotation.y,
      -0.38 + (isLaughing ? Math.sin(t * 16) * 0.14 : 0),
      0.15
    );

    if (isLaughing) {
      blackCat.bodyPivot.position.y = 0.65 + Math.abs(Math.sin(t * 14)) * 0.18;
      blackCat.bodyPivot.rotation.x = -0.18 + Math.sin(t * 28) * 0.08;
      blackCat.pawFL.position.y = 0.11 + Math.abs(Math.sin(t * 14)) * 0.16;
    } else {
      blackCat.bodyPivot.position.y = 0.65 + Math.sin(t * 2.0) * 0.025;
      blackCat.bodyPivot.rotation.x = THREE.MathUtils.lerp(blackCat.bodyPivot.rotation.x, 0, 0.12);
      blackCat.pawFL.position.y = THREE.MathUtils.lerp(blackCat.pawFL.position.y, 0.11, 0.15);
    }

    blackCat.tailSegments.forEach((seg, idx) => {
      seg.rotation.z = Math.sin(t * (isLaughing ? 8 : 2.1) - idx * 0.5) * 0.18;
      seg.rotation.x = 0.22;
    });

    renderer.render(scene, camera);
  }

  animate();
}
