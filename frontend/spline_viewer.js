/**
 * Spline 3D Integration & Interactive Runtime Controller
 * Seamlessly manages Spline 3D scene loading, events, and canvas toggles
 */

export class SplineViewer {
  constructor(containerElement) {
    this.container = containerElement;
    this.splineApp = null;
    this.isLoaded = false;
    this.splineSceneUrl = 'https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode'; // High-tech 3D Interactive Cyber Hand
  }

  async init() {
    try {
      // Load Spline runtime module dynamically
      const { Application } = await import('https://esm.sh/@splinetool/runtime@1.9.0');
      
      const canvas = document.createElement('canvas');
      canvas.id = 'spline-canvas';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      this.container.appendChild(canvas);

      this.splineApp = new Application(canvas);
      await this.splineApp.load(this.splineSceneUrl);
      this.isLoaded = true;
      // console.log("Spline 3D Scene loaded successfully.");
    } catch (err) {
      // Graceful fallback for offline / disconnected environments
      this.renderSplineFallback();
    }
  }

  renderSplineFallback() {
    this.container.innerHTML = `
      <div style="position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); text-align:center; color:#94a3b8;">
        <div style="font-size:3rem; margin-bottom:12px;">🎨</div>
        <h3 style="color:#e2e8f0; font-size:1.2rem; font-weight:800; margin-bottom:6px;">Spline 3D Visual Scene</h3>
        <p style="font-size:0.85rem; max-width:320px; line-height:1.5;">Interactive 3D model container ready. Switch to Threlte 3D Avatar for real-time skeletal hand kinematics.</p>
      </div>
    `;
  }

  show() {
    this.container.classList.add('active');
  }

  hide() {
    this.container.classList.remove('active');
  }
}
