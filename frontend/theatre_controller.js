/**
 * Theatre.js Animation & Timeline Motion Controller
 * Orchestrates cinematic sequences, camera choreographies, and light sweeps
 */

export class TheatreController {
  constructor(threlteScene) {
    this.threlte = threlteScene;
    this.isPlaying = false;
    this.currentTime = 0;
    this.duration = 4.0; // 4 second cinematic loop
    this.rafId = null;

    // UI elements
    this.playBtn = document.getElementById('btn-theatre-play');
    this.scrubber = document.getElementById('theatre-scrubber');
    this.timecode = document.getElementById('theatre-timecode');

    this.initUI();
  }

  initUI() {
    if (this.playBtn) {
      this.playBtn.addEventListener('click', () => this.togglePlay());
    }

    if (this.scrubber) {
      this.scrubber.addEventListener('input', (e) => {
        this.seek(parseFloat(e.target.value));
      });
    }

    // Try loading Theatre.js Studio dynamically if available
    this.initTheatreCore();
  }

  async initTheatreCore() {
    try {
      const core = await import('https://esm.sh/@theatre/core@0.7.1');
      if (core && core.getProject) {
        this.project = core.getProject('SignLanguage3DStudio');
        this.sheet = this.project.sheet('SceneChoreography');

        // Register camera object for Theatre.js timeline
        this.theatreCamera = this.sheet.object('CameraRig', {
          posX: 0,
          posY: 1.2,
          posZ: 3.8,
          rotY: 0
        });

        this.theatreCamera.onValuesChange((vals) => {
          if (this.isPlaying && this.threlte && this.threlte.camera) {
            this.threlte.camera.position.set(vals.posX, vals.posY, vals.posZ);
          }
        });
      }
    } catch (e) {
      // Fallback to internal high-performance keyframe interpolation
      // console.log("Theatre.js core running in lightweight standalone mode.");
    }
  }

  togglePlay() {
    this.isPlaying = !this.isPlaying;
    if (this.playBtn) {
      this.playBtn.innerHTML = this.isPlaying ? '⏸' : '▶';
    }

    if (this.isPlaying) {
      this.lastTick = performance.now();
      this.loop();
    } else {
      if (this.rafId) cancelAnimationFrame(this.rafId);
    }
  }

  seek(timeInSeconds) {
    this.currentTime = Math.max(0, Math.min(timeInSeconds, this.duration));
    this.updateMotion(this.currentTime);

    if (this.scrubber) {
      this.scrubber.value = this.currentTime;
    }
    if (this.timecode) {
      this.timecode.textContent = `00:0${this.currentTime.toFixed(1)} / 00:0${this.duration.toFixed(1)}`;
    }
  }

  loop() {
    if (!this.isPlaying) return;

    const now = performance.now();
    const dt = (now - this.lastTick) / 1000;
    this.lastTick = now;

    this.currentTime += dt;
    if (this.currentTime >= this.duration) {
      this.currentTime = 0;
    }

    this.seek(this.currentTime);
    this.rafId = requestAnimationFrame(() => this.loop());
  }

  updateMotion(t) {
    if (!this.threlte || !this.threlte.camera) return;

    // Smooth sinusoidal cinematic camera trajectory
    const progress = t / this.duration;
    const angle = progress * Math.PI * 2;

    const radius = 3.6;
    const camX = Math.sin(angle) * 1.8;
    const camY = 1.0 + Math.sin(angle * 2) * 0.4;
    const camZ = 2.8 + Math.cos(angle) * 0.8;

    this.threlte.camera.position.set(camX, camY, camZ);
    this.threlte.controls.target.set(0, 0.2, 0);

    // Accent light color sweep
    if (this.threlte.accentPointLight) {
      const hue = (progress + 0.5) % 1.0;
      this.threlte.accentPointLight.color.setHSL(hue, 0.9, 0.5);
    }
  }

  triggerRecognitionPulse() {
    // Quick camera jolt & light bloom
    if (!this.threlte) return;

    const origPos = this.threlte.camera.position.clone();
    const zoomPos = origPos.clone().multiplyScalar(0.92);

    const startTime = performance.now();
    const duration = 350;

    const pulse = (time) => {
      const elapsed = time - startTime;
      const p = Math.min(elapsed / duration, 1.0);
      const ease = Math.sin(p * Math.PI); // Smooth in and back

      this.threlte.camera.position.lerpVectors(origPos, zoomPos, ease);

      if (p < 1.0) {
        requestAnimationFrame(pulse);
      } else {
        this.threlte.camera.position.copy(origPos);
      }
    };
    requestAnimationFrame(pulse);
  }
}
