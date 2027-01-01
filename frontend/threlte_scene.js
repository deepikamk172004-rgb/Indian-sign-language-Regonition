/**
 * Threlte & Three.js 3D Interactive Hand Avatar & Kinematic Scene
 * Production 3D Engine with Cybernetic Atmosphere and 42 Sign Poses
 */

import * as THREE from 'https://esm.sh/three@0.160.0';
import { OrbitControls } from 'https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js';

// MediaPipe Hand Connection Graph (21 landmarks)
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [0, 13], [13, 14], [14, 15], [15, 16],// Ring
  [0, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [5, 9], [9, 13], [13, 17], [0, 17]     // Palm Base
];

// Canonical 3D Poses for Sign Language Dictionary (Normalized landmarks)
const CANONICAL_POSES = {
  "HELLO": generateOpenHandPose(0.0),
  "PLEASE": generateOpenPalmUpPose(),
  "YES": generateThumbsUpPose(),
  "NO": generateThumbsDownPose(),
  "GOOD": generateOkPose(),
  "NAME": generateSignLPose(),
  "HOW_ARE_YOU": generateSalutePose(),
  "HOME": generateOpenPalmUpPose(),
  "SCHOOL": generateThreePose(),
  "FAMILY": generatePeacePose(),
  "HAPPY": generateHeartPose(),
  "SAD": generateOpenHandPose(0.2),
  "SICK": generatePinchSmallPose(),
  "ANGRY": generatePointForwardPose(),
  "FRIEND": generatePeacePose(),
  "REST": generateSleepPose(),
  "TOILET": generatePointForwardPose(),
  "WHERE": generatePointPose(),
  "WHEN": generateTimeWatchPose(),
  "WHY": generateCrossedFingersPose(),
  "WHAT": generateSignCPose(),
  "MAYBE": generateOpenHandPose(0.15),
  "WE": generateOpenHandPose(-0.1),
  "THEY": generatePointPose(),
  "WALK": generateOpenHandPose(0.05),
  "RUN": generateFingerGunPose(),
  "READ": generateSignLPose(),
  "WRITE": generatePinchPose(),
  "WORK": generateFistPose(),
  "MONEY": generatePinchSmallPose(),
  "DAY": generateOpenHandPose(0.0),
  "NIGHT": generateFistPose(),
  "NAMASTE_PLEASE": generateNamastePose(),
  "THANK_YOU": generateOpenHandPose(0.15),
  "YES_THUMBS_UP": generateThumbsUpPose(),
  "NO_THUMBS_DOWN": generateThumbsDownPose(),
  "OK_PERFECT": generateOkPose(),
  "PEACE_VICTORY": generatePeacePose(),
  "I_LOVE_YOU": generateIlyPose(),
  "CALL_ME": generateCallMePose(),
  "STOP": generateOpenHandPose(-0.1),
  "HELP": generateFistPose(),
  "WATER": generateWaterPose(),
  "FOOD_EAT": generatePinchPose(),
  "EMERGENCY": generateOpenHandPose(0.3),
  "I_ME": generatePointPose(),
  "YOU": generatePointForwardPose(),
  "ONE": generateOnePose(),
  "TWO": generatePeacePose(),
  "THREE": generateThreePose(),
  "FOUR": generateFourPose(),
  "FIVE": generateOpenHandPose(0.0),
  "FIST": generateFistPose(),
  "ROCK_ON": generateRockOnPose(),
  "CROSSED_FINGERS": generateCrossedFingersPose(),
  "POINT_UP": generateOnePose(),
  "POINT_FORWARD": generatePointForwardPose(),
  "FINGER_GUN": generateFingerGunPose(),
  "PINCH_SMALL": generatePinchSmallPose(),
  "OPEN_PALM_UP": generateOpenPalmUpPose(),
  "SALUTE": generateSalutePose(),
  "HEART_HANDS": generateHeartPose(),
  "TIME_WATCH": generateTimeWatchPose(),
  "PHONE_TALK": generateCallMePose(),
  "SLEEP_TIRED": generateOpenHandPose(0.2),
  "MEDICINE_PILL": generatePinchSmallPose(),
  "PAIN_HURT": generatePointForwardPose(),
  "CLAP_APPLAUSE": generateOpenHandPose(0.0),
  "PEACE_INVERTED": generateInvertedPeacePose(),
  "THREE_GERMAN": generateThreeGermanPose(),
  "SIGN_L": generateSignLPose(),
  "SIGN_C": generateSignCPose(),
  "SURRENDER": generateOpenHandPose(0.4)
};

export class ThrelteScene {
  constructor(containerElement) {
    this.container = containerElement;
    this.width = containerElement.clientWidth || window.innerWidth;
    this.height = containerElement.clientHeight || window.innerHeight;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;

    // 3D Hand Components
    this.jointMeshes = [];
    this.boneMeshes = [];
    this.secondaryJointMeshes = [];
    this.secondaryBoneMeshes = [];
    this.secondaryHandGroup = null;
    this.palmMesh = null;
    this.currentLandmarks = null;
    this.targetLandmarks = null;
    this.isInterpolating = false;
    this.interpolateProgress = 0;

    // Cybernetic particles & lighting
    this.particleSystem = null;
    this.accentPointLight = null;
    this.gridHelper = null;

    this.initScene();
    this.buildAtmosphere();
    this.build3DHand();
    this.bindEvents();
    this.animate();
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x08090e);
    this.scene.fog = new THREE.FogExp2(0x08090e, 0.04);

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 100);
    this.camera.position.set(0, 1.2, 3.8);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxDistance = 10;
    this.controls.minDistance = 1.2;
    this.controls.maxPolarAngle = Math.PI / 2 + 0.1;
    this.controls.target.set(0, 0.2, 0);

    // Dynamic Lighting
    const ambientLight = new THREE.AmbientLight(0x1e1b4b, 1.8);
    this.scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.5);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa855f7, 2.0);
    rimLight.position.set(-5, 3, -4);
    this.scene.add(rimLight);

    this.accentPointLight = new THREE.PointLight(0x06b6d4, 3.0, 8);
    this.accentPointLight.position.set(0, 0.5, 1);
    this.scene.add(this.accentPointLight);
  }

  buildAtmosphere() {
    // 1. Cybernetic Floor Grid
    const gridGeo = new THREE.PlaneGeometry(30, 30, 30, 30);
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x4f46e5,
      wireframe: true,
      transparent: true,
      opacity: 0.12
    });
    this.gridHelper = new THREE.Mesh(gridGeo, gridMat);
    this.gridHelper.rotation.x = -Math.PI / 2;
    this.gridHelper.position.y = -1.2;
    this.scene.add(this.gridHelper);

    // 2. Deep Space Cyber Dust Particles
    const particleCount = 700;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 20;
      positions[i + 1] = (Math.random() - 0.5) * 15;
      positions[i + 2] = (Math.random() - 0.5) * 20;

      // Blend between cyan and purple
      const t = Math.random();
      colors[i] = THREE.MathUtils.lerp(0.02, 0.65, t);
      colors[i + 1] = THREE.MathUtils.lerp(0.71, 0.33, t);
      colors[i + 2] = THREE.MathUtils.lerp(0.83, 0.96, t);
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    });

    this.particleSystem = new THREE.Points(geometry, material);
    this.scene.add(this.particleSystem);
  }

  build3DHand() {
    this.handGroup = new THREE.Group();
    this.scene.add(this.handGroup);

    this.secondaryHandGroup = new THREE.Group();
    this.secondaryHandGroup.position.x = 1.5;
    this.scene.add(this.secondaryHandGroup);

    const createHandMeshes = (targetGroup, collection, boneCollection) => {
      const jointGeo = new THREE.SphereGeometry(0.045, 16, 16);
      const jointMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.7,
        roughness: 0.2,
        metalness: 0.8
      });

      const fingertipMat = new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x9333ea,
        emissiveIntensity: 1.0,
        roughness: 0.1,
        metalness: 0.9
      });

      for (let i = 0; i < 21; i++) {
        const isTip = [4, 8, 12, 16, 20].includes(i);
        const mesh = new THREE.Mesh(jointGeo, isTip ? fingertipMat : jointMat);
        mesh.castShadow = true;
        collection.push(mesh);
        targetGroup.add(mesh);
      }

      const boneGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 12);
      const boneMat = new THREE.MeshStandardMaterial({
        color: 0x6366f1,
        emissive: 0x4f46e5,
        emissiveIntensity: 0.5,
        roughness: 0.3,
        metalness: 0.7,
        transparent: true,
        opacity: 0.85
      });

      for (let i = 0; i < HAND_CONNECTIONS.length; i++) {
        const mesh = new THREE.Mesh(boneGeo, boneMat);
        mesh.castShadow = true;
        boneCollection.push(mesh);
        targetGroup.add(mesh);
      }
    };

    createHandMeshes(this.handGroup, this.jointMeshes, this.boneMeshes);
    createHandMeshes(this.secondaryHandGroup, this.secondaryJointMeshes, this.secondaryBoneMeshes);

    this.secondaryHandGroup.visible = false;

    // Default to Open Hand Pose
    this.setHandPose(CANONICAL_POSES["HELLO"]);
  }

  updateFromLandmarks(landmarks) {
    if (!landmarks || landmarks.length === 0) {
      this.handGroup.visible = false;
      this.secondaryHandGroup.visible = false;
      return;
    }

    const landmarkSets = Array.isArray(landmarks[0]) ? landmarks : [landmarks];
    const handCount = Math.min(landmarkSets.length, 2);

    this.handGroup.visible = handCount > 0;
    this.secondaryHandGroup.visible = handCount > 1;
    this.handGroup.position.x = 0;
    this.secondaryHandGroup.position.x = 1.5;

    landmarkSets.forEach((hand, index) => {
      if (hand.length < 21) return;
      const scale = 2.4;
      const offsetX = index === 1 ? 1.5 : 0.0;
      const offsetY = -0.4;
      const offsetZ = 0.0;

      const mapped = hand.map(pt => ({
        x: (pt.x - 0.5) * -scale + offsetX,
        y: (0.5 - pt.y) * scale + offsetY,
        z: (pt.z || 0) * -scale + offsetZ
      }));

      this.renderHandPointers(mapped, index);
    });

    if (handCount < 2) {
      this.secondaryHandGroup.visible = false;
    }
  }

  setHandPose(poseLandmarks) {
    if (!poseLandmarks) return;
    this.currentLandmarks = poseLandmarks;
    this.renderHandPointers(poseLandmarks);
  }

  animateToSign(signName, duration = 600) {
    const targetPose = CANONICAL_POSES[signName] || CANONICAL_POSES["HELLO"];
    if (!this.currentLandmarks) {
      this.setHandPose(targetPose);
      return;
    }

    this.startPose = JSON.parse(JSON.stringify(this.currentLandmarks));
    this.targetPose = targetPose;
    this.animStartTime = performance.now();
    this.animDuration = duration;
    this.isInterpolating = true;

    // Pulse accent lighting
    if (this.accentPointLight) {
      this.accentPointLight.color.setHex(0xa855f7);
      this.accentPointLight.intensity = 4.5;
    }
  }

  renderHandPointers(pts, handIndex = 0) {
    const jointMeshes = handIndex === 1 ? this.secondaryJointMeshes : this.jointMeshes;
    const boneMeshes = handIndex === 1 ? this.secondaryBoneMeshes : this.boneMeshes;

    this.currentLandmarks = pts;

    // 1. Position Joints
    for (let i = 0; i < 21; i++) {
      const p = pts[i];
      if (jointMeshes[i]) {
        jointMeshes[i].position.set(p.x, p.y, p.z);
      }
    }

    // 2. Position and Orient Bones
    for (let i = 0; i < HAND_CONNECTIONS.length; i++) {
      const [idxA, idxB] = HAND_CONNECTIONS[i];
      const pA = pts[idxA];
      const pB = pts[idxB];
      const bone = boneMeshes[i];

      if (!pA || !pB || !bone) continue;

      const vA = new THREE.Vector3(pA.x, pA.y, pA.z);
      const vB = new THREE.Vector3(pB.x, pB.y, pB.z);

      const distance = vA.distanceTo(vB);
      bone.scale.set(1, distance, 1);

      // Midpoint position
      const mid = new THREE.Vector3().addVectors(vA, vB).multiplyScalar(0.5);
      bone.position.copy(mid);

      // Orient cylinder along vector
      const up = new THREE.Vector3(0, 1, 0);
      const dir = new THREE.Vector3().subVectors(vB, vA).normalize();
      bone.quaternion.setFromUnitVectors(up, dir);
    }
  }

  setCameraAngle(angleMode) {
    const duration = 800;
    let targetPos = { x: 0, y: 1.2, z: 3.8 };
    let targetLook = { x: 0, y: 0.2, z: 0 };

    if (angleMode === 'focus') {
      targetPos = { x: 0, y: 0.3, z: 2.2 };
      targetLook = { x: 0, y: 0.1, z: 0 };
    } else if (angleMode === 'cinematic') {
      targetPos = { x: 2.5, y: 1.8, z: 2.8 };
      targetLook = { x: 0, y: 0.2, z: 0 };
    } else if (angleMode === 'top') {
      targetPos = { x: 0, y: 4.2, z: 0.1 };
      targetLook = { x: 0, y: 0, z: 0 };
    }

    // Smooth lerp camera
    const startPos = this.camera.position.clone();
    const startTime = performance.now();

    const animateCam = (time) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1.0);
      const ease = 1 - Math.pow(1 - progress, 3); // cubic ease out

      this.camera.position.x = THREE.MathUtils.lerp(startPos.x, targetPos.x, ease);
      this.camera.position.y = THREE.MathUtils.lerp(startPos.y, targetPos.y, ease);
      this.camera.position.z = THREE.MathUtils.lerp(startPos.z, targetPos.z, ease);
      this.controls.target.set(targetLook.x, targetLook.y, targetLook.z);

      if (progress < 1.0) {
        requestAnimationFrame(animateCam);
      }
    };
    requestAnimationFrame(animateCam);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const now = performance.now();

    // 1. Handle Pose Interpolation
    if (this.isInterpolating) {
      const elapsed = now - this.animStartTime;
      const progress = Math.min(elapsed / this.animDuration, 1.0);
      const ease = 1 - Math.pow(1 - progress, 3);

      const interpolated = [];
      for (let i = 0; i < 21; i++) {
        const s = this.startPose[i];
        const t = this.targetPose[i];
        interpolated.push({
          x: THREE.MathUtils.lerp(s.x, t.x, ease),
          y: THREE.MathUtils.lerp(s.y, t.y, ease),
          z: THREE.MathUtils.lerp(s.z, t.z, ease)
        });
      }

      this.renderHandPointers(interpolated);

      if (progress >= 1.0) {
        this.isInterpolating = false;
        if (this.accentPointLight) {
          this.accentPointLight.color.setHex(0x06b6d4);
          this.accentPointLight.intensity = 3.0;
        }
      }
    }

    // 2. Slow particle rotation
    if (this.particleSystem) {
      this.particleSystem.rotation.y += 0.0006;
    }

    // Keep the 3D avatar static when idle so it only responds to real user input.
    // No autonomous floating or motion is allowed unless a sign is actively detected or the user explicitly plays a sequence.
    if (!this.isInterpolating && this.handGroup) {
      this.handGroup.position.y = 0;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.width = this.container.clientWidth || window.innerWidth;
      this.height = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.width, this.height);
    });
  }
}

// -------------------------------------------------------------
// Procedural Canonical Hand Pose Generators (21 3D Points)
// -------------------------------------------------------------
function generateOpenHandPose(spread = 0.0) {
  return [
    { x: 0, y: -0.6, z: 0 },          // 0: Wrist
    { x: -0.22, y: -0.4, z: 0.05 },    // 1: Thumb CMC
    { x: -0.38, y: -0.25, z: 0.1 },    // 2: Thumb MCP
    { x: -0.48, y: -0.1, z: 0.12 },    // 3: Thumb IP
    { x: -0.56, y: 0.05, z: 0.15 },    // 4: Thumb Tip
    { x: -0.18, y: -0.05, z: 0 },      // 5: Index MCP
    { x: -0.20 - spread, y: 0.22, z: 0 }, // 6: Index PIP
    { x: -0.22 - spread, y: 0.42, z: 0 }, // 7: Index DIP
    { x: -0.24 - spread, y: 0.60, z: 0 }, // 8: Index Tip
    { x: -0.05, y: -0.02, z: 0 },      // 9: Middle MCP
    { x: -0.05, y: 0.26, z: 0 },       // 10: Middle PIP
    { x: -0.05, y: 0.48, z: 0 },       // 11: Middle DIP
    { x: -0.05, y: 0.68, z: 0 },       // 12: Middle Tip
    { x: 0.10, y: -0.05, z: 0 },       // 13: Ring MCP
    { x: 0.12 + spread, y: 0.22, z: 0 },// 14: Ring PIP
    { x: 0.14 + spread, y: 0.42, z: 0 },// 15: Ring DIP
    { x: 0.15 + spread, y: 0.58, z: 0 },// 16: Ring Tip
    { x: 0.24, y: -0.12, z: 0 },       // 17: Pinky MCP
    { x: 0.28 + spread*2, y: 0.10, z: 0 },// 18: Pinky PIP
    { x: 0.31 + spread*2, y: 0.28, z: 0 },// 19: Pinky DIP
    { x: 0.34 + spread*2, y: 0.44, z: 0 } // 20: Pinky Tip
  ];
}

function generateThumbsUpPose() {
  const pose = generateOpenHandPose();
  // Thumb up
  pose[1] = { x: -0.15, y: -0.4, z: 0.05 };
  pose[2] = { x: -0.22, y: -0.2, z: 0.1 };
  pose[3] = { x: -0.24, y: 0.1, z: 0.12 };
  pose[4] = { x: -0.25, y: 0.45, z: 0.15 };
  // Curl 4 fingers
  curlFinger(pose, 5, 8, -0.16);
  curlFinger(pose, 9, 12, -0.05);
  curlFinger(pose, 13, 16, 0.08);
  curlFinger(pose, 17, 20, 0.20);
  return pose;
}

function generateThumbsDownPose() {
  const pose = generateThumbsUpPose();
  pose[3] = { x: -0.24, y: -0.6, z: 0.1 };
  pose[4] = { x: -0.25, y: -0.85, z: 0.12 };
  return pose;
}

function generateFistPose() {
  const pose = generateOpenHandPose();
  curlFinger(pose, 5, 8, -0.16);
  curlFinger(pose, 9, 12, -0.05);
  curlFinger(pose, 13, 16, 0.08);
  curlFinger(pose, 17, 20, 0.20);
  pose[3] = { x: -0.15, y: -0.1, z: 0.15 };
  pose[4] = { x: -0.05, y: -0.05, z: 0.2 };
  return pose;
}

function generatePeacePose() {
  const pose = generateOpenHandPose();
  curlFinger(pose, 13, 16, 0.08);
  curlFinger(pose, 17, 20, 0.20);
  // Spread index and middle
  pose[8] = { x: -0.32, y: 0.62, z: 0 };
  pose[12] = { x: 0.15, y: 0.65, z: 0 };
  // Thumb tucked
  pose[4] = { x: -0.05, y: -0.1, z: 0.18 };
  return pose;
}

function generateInvertedPeacePose() {
  const pose = generatePeacePose();
  pose[8] = { x: -0.25, y: -0.5, z: 0 };
  pose[12] = { x: 0.10, y: -0.55, z: 0 };
  return pose;
}

function generateIlyPose() {
  const pose = generateOpenHandPose();
  curlFinger(pose, 9, 12, -0.05);
  curlFinger(pose, 13, 16, 0.08);
  // Thumb extended out
  pose[4] = { x: -0.55, y: 0.1, z: 0.1 };
  return pose;
}

function generateRockOnPose() {
  const pose = generateIlyPose();
  // Thumb tucked across
  pose[4] = { x: -0.08, y: -0.08, z: 0.15 };
  return pose;
}

function generateCallMePose() {
  const pose = generateOpenHandPose();
  curlFinger(pose, 5, 8, -0.16);
  curlFinger(pose, 9, 12, -0.05);
  curlFinger(pose, 13, 16, 0.08);
  pose[4] = { x: -0.55, y: 0.25, z: 0.1 };
  pose[20] = { x: 0.45, y: 0.40, z: 0 };
  return pose;
}

function generateOkPose() {
  const pose = generateOpenHandPose();
  // Pinch thumb tip and index tip
  pose[4] = { x: -0.12, y: 0.28, z: 0.1 };
  pose[8] = { x: -0.12, y: 0.28, z: 0.05 };
  return pose;
}

function generatePinchSmallPose() {
  const pose = generateFistPose();
  pose[4] = { x: -0.15, y: 0.12, z: 0.1 };
  pose[8] = { x: -0.15, y: 0.22, z: 0.1 };
  return pose;
}

function generateOnePose() {
  const pose = generateOpenHandPose();
  curlFinger(pose, 9, 12, -0.05);
  curlFinger(pose, 13, 16, 0.08);
  curlFinger(pose, 17, 20, 0.20);
  pose[4] = { x: -0.08, y: -0.1, z: 0.12 };
  pose[8] = { x: -0.18, y: 0.65, z: 0 };
  return pose;
}

function generatePointPose() {
  return generateOnePose();
}

function generatePointForwardPose() {
  const pose = generateOnePose();
  pose[7] = { x: -0.18, y: 0.1, z: 0.4 };
  pose[8] = { x: -0.18, y: 0.1, z: 0.65 };
  return pose;
}

function generateFingerGunPose() {
  const pose = generatePointForwardPose();
  pose[4] = { x: -0.22, y: 0.38, z: 0.1 };
  return pose;
}

function generateThreePose() {
  const pose = generateOpenHandPose();
  curlFinger(pose, 17, 20, 0.20);
  pose[4] = { x: -0.08, y: -0.1, z: 0.12 };
  return pose;
}

function generateThreeGermanPose() {
  const pose = generateOpenHandPose();
  curlFinger(pose, 13, 16, 0.08);
  curlFinger(pose, 17, 20, 0.20);
  pose[4] = { x: -0.45, y: 0.15, z: 0.1 };
  return pose;
}

function generateFourPose() {
  const pose = generateOpenHandPose();
  pose[4] = { x: -0.08, y: -0.1, z: 0.12 };
  return pose;
}

function generateSignLPose() {
  const pose = generateOnePose();
  pose[4] = { x: -0.55, y: -0.05, z: 0 };
  pose[8] = { x: -0.18, y: 0.65, z: 0 };
  return pose;
}

function generateSignCPose() {
  const pose = generateOpenHandPose();
  for (let i = 5; i <= 8; i++) pose[i].z += 0.25;
  for (let i = 9; i <= 12; i++) pose[i].z += 0.28;
  for (let i = 13; i <= 16; i++) pose[i].z += 0.25;
  for (let i = 17; i <= 20; i++) pose[i].z += 0.20;
  pose[4].z += 0.25;
  return pose;
}

function generateCrossedFingersPose() {
  const pose = generatePeacePose();
  pose[8] = { x: -0.06, y: 0.62, z: 0.04 };
  pose[12] = { x: -0.12, y: 0.63, z: -0.04 };
  return pose;
}

function generateNamastePose() {
  const pose = generateOpenHandPose();
  pose[0] = { x: 0, y: -0.4, z: 0.2 };
  return pose;
}

function generateHeartPose() {
  const pose = generateOpenHandPose();
  pose[4] = { x: -0.05, y: 0.05, z: 0.1 };
  pose[8] = { x: -0.05, y: 0.35, z: 0.1 };
  curlFinger(pose, 9, 12, -0.05);
  curlFinger(pose, 13, 16, 0.08);
  curlFinger(pose, 17, 20, 0.20);
  return pose;
}

function generateSleepPose() {
  const pose = generateOpenHandPose();
  pose[4] = { x: -0.08, y: 0.15, z: 0.12 };
  pose[8] = { x: -0.12, y: 0.10, z: 0.05 };
  pose[12] = { x: -0.08, y: 0.05, z: 0.05 };
  pose[16] = { x: 0.06, y: 0.02, z: 0.05 };
  pose[20] = { x: 0.16, y: -0.02, z: 0.05 };
  curlFinger(pose, 5, 8, -0.12);
  curlFinger(pose, 9, 12, -0.05);
  curlFinger(pose, 13, 16, 0.08);
  curlFinger(pose, 17, 20, 0.20);
  return pose;
}

function generateOpenPalmUpPose() {
  const pose = generateOpenHandPose();
  for (let i = 0; i < 21; i++) {
    const tempY = pose[i].y;
    pose[i].y = pose[i].z;
    pose[i].z = -tempY;
  }
  return pose;
}

function generateSalutePose() {
  const pose = generateOpenHandPose();
  pose[8].y = 0.85;
  pose[12].y = 0.88;
  return pose;
}

function generateTimeWatchPose() {
  const pose = generateOnePose();
  pose[8] = { x: 0.2, y: -0.5, z: 0.1 };
  return pose;
}

function generateWaterPose() {
  const pose = generateThreePose();
  pose[8].z += 0.15;
  return pose;
}

function generatePinchPose() {
  const pose = generateFistPose();
  pose[4] = { x: -0.1, y: 0.2, z: 0.1 };
  pose[8] = { x: -0.1, y: 0.2, z: 0.1 };
  return pose;
}

function curlFinger(pose, startIdx, endIdx, xOffset) {
  pose[startIdx + 1] = { x: xOffset, y: 0.12, z: 0.15 };
  pose[startIdx + 2] = { x: xOffset, y: -0.05, z: 0.20 };
  pose[endIdx] = { x: xOffset, y: -0.12, z: 0.10 };
}
