<script>
  import { Canvas, T } from '@threlte/core';
  import { OrbitControls } from '@threlte/extras';
  import { SheetObject } from '@threlte/theatre';

  export let activeSign = 'HELLO';
</script>

<div class="canvas-container">
  <Canvas>
    <T.PerspectiveCamera makeDefault position={[0, 1.2, 3.8]} fov={45}>
      <OrbitControls enableDamping target={[0, 0.2, 0]} />
    </T.PerspectiveCamera>

    <T.AmbientLight color="#1e1b4b" intensity={1.8} />
    <T.DirectionalLight position={[5, 8, 5]} intensity={2.5} castShadow color="#38bdf8" />
    <T.PointLight position={[0, 0.5, 1]} intensity={3.0} color="#06b6d4" />

    <!-- Cyber Hand Rig with Theatre.js Animation Sheet -->
    <SheetObject key="HandRig">
      <T.Group position={[0, 0, 0]}>
        <T.Mesh position={[0, -0.6, 0]}>
          <T.SphereGeometry args={[0.08, 16, 16]} />
          <T.MeshStandardMaterial color="#06b6d4" emissive="#0891b2" roughness={0.2} />
        </T.Mesh>
      </T.Group>
    </SheetObject>
  </Canvas>
</div>

<style>
  .canvas-container {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
  }
</style>
