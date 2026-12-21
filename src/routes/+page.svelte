<script>
  import { resolve } from '$app/paths'; // adds the GitHub Pages base path
  import Tex from '#lib/Tex.svelte';

  // `math` is optional LaTeX, shown between `text` and `after`.
  const demos = [
    { path: '/coordinates', title: 'Coordinates in a basis', text: 'Find', math: '[v]_B', after: 'for a vector.' },
    { path: '/transformations', title: 'Matrix of a linear transformation', text: 'Define T and find its matrix from B to C.' }
  ];
</script>

<svelte:head><title>Linear Algebra Tools</title></svelte:head>
<header><div><h1>Linear Algebra Tools</h1></div></header>
<!-- <main>
  {#each demos as demo (demo.path)}
    <a class="card" href={resolve(demo.path)} target="_blank">
      <h2>{demo.title}</h2>
      <p class="muted">
        {demo.text}
        {#if demo.math}
          <Tex math={demo.math} /> {demo.after}
        {/if}
      </p>
    </a>
  {/each}
</main> -->
<main>
  <a class="card" href="/coordinates">
    <h2>Coordinates in a basis</h2>
    <p>Find <Tex math="[\boldsymbol v]_B" /> for a vector <Tex math="\boldsymbol v\in V"/>.</p>
  </a>

  <a class="card" href="/transformations">
    <h2>Matrix of a linear transformation</h2>
    <p>
      For a linear transformation <Tex math="T \colon V \to W" />, find the matrix 
      <Tex math="[T]_C^B" /> representing <Tex math="T" /> from the ordered basis 
      <Tex math="B" /> to the ordered basis <Tex math="C" />.
    </p>
  </a>
</main>

<!-- Define T and find its matrix from B to C. -->

    <!-- <h2>Matrix of T from B to C</h2>
      <Tex display math={`[T]^{B}_{C} = ${matrix(outcome.data.result)}`} /> -->
