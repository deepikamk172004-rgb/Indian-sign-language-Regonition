<script>
  import { onMount } from 'svelte';
  import ThrelteHand from './components/ThrelteHand.svelte';
  import TheatreTimeline from './components/TheatreTimeline.svelte';
  import SplineScene from './components/SplineScene.svelte';

  let currentMode = 'threlte';
  let activeSign = 'HELLO';
  let targetLang = 'Hindi';
  let confidence = 0.96;
</script>

<main class="app-root">
  {#if currentMode === 'threlte'}
    <ThrelteHand {activeSign} />
  {:else}
    <SplineScene />
  {/if}

  <TheatreTimeline />
</main>

<style>
  :global(body) {
    margin: 0;
    padding: 0;
    background: #08090e;
    overflow: hidden;
    font-family: 'Plus Jakarta Sans', sans-serif;
  }
  .app-root {
    position: relative;
    width: 100vw;
    height: 100vh;
  }
</style>
