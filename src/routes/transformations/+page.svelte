<script>
  import Tex from '#lib/Tex.svelte';
  import { num, matrix, randomBasis } from '#lib/math.js';
  import { dim, identity, zeros, element, analyse } from '#lib/linear.js';

  // Start with the derivative from R_3[x] to R_2[x].
  const derivative = '0, 0, 0\n1, 0, 0\n0, 2, 0\n0, 0, 3';
const permutation = 
`0, 0, 1
1, 0, 0
0, 1, 0`;

const nilpotent = `0, 0, 0
1, 0, 0
0, 1, 0`;

const trace2by2 = 
`1
0
0
1`;
const trace3by3 = 
`1
0
0
0
1
0
0
0
1`;

  let V = $state({ type: 'P', m: 2, n: 3 });
  let W = $state({ type: 'P', m: 2, n: 2 });
  let T = $state(derivative);
  let B = $state(identity(4));
  let C = $state(identity(3));

  let outcome = $derived.by(() => {
    try {
      return { data: analyse(V, W, T, B, C) };
    } catch (e) {
      return { error: e.message };
    }
  });

  // Changing a space makes the old numbers meaningless, so start fresh.
  function reset() {
    for (const s of [V, W]) {
      const max = s.type === 'M' ? 3 : 6;
      s.m = Math.min(Math.max(Math.round(s.m) || 1, 1), 3);
      s.n = Math.min(Math.max(Math.round(s.n) || 1, 1), max);
    }
    T = zeros(dim(V), dim(W));
    B = identity(dim(V));
    C = identity(dim(W));
  }

  function setToZero() {
    return zeros(dim(V), dim(W));
  }

  function loadDerivative() {
    V = { type: 'P', m: 2, n: 3 };
    W = { type: 'P', m: 2, n: 2 };
    T = derivative;
    B = identity(4);
    C = identity(3);
  }

  function loadPermutation() {
  V = { type: 'R', m: 0, n: 3 };
  W = { type: 'R', m: 0, n: 3 };

  T = permutation;

  B = identity(3);
  C = identity(3);
}

function loadNilpotent() {
  V = { type: 'R', m: 0, n: 3 };
  W = { type: 'R', m: 0, n: 3 };

  T = nilpotent;

  B = identity(3);
  C = identity(3);
}

function loadTrace2by2() {
  V = { type: 'M', m: 2, n: 2 };
  W = { type: 'R', m: 0, n: 1 };

  T = trace2by2;

  B = identity(4);
  C = identity(1);
}

function loadTrace3by3() {
  V = { type: 'M', m: 3, n: 3 };
  W = { type: 'R', m: 0, n: 1 };

  T = trace3by3;

  B = identity(9);
  C = identity(1);
}

  const unit = (size, j) => Array.from({ length: size }, (_, i) => (i === j ? '1' : '0'));
  const show = (space, values) => element(space, values.map(num));
</script>

<svelte:head><title>Matrix of a Linear Transformation</title></svelte:head>

<!-- A snippet is reusable markup: used below for both V and W -->
{#snippet picker(label, space)}
  <div class="box">
    <h3>{label}</h3>
    <select bind:value={space.type} onchange={reset}>
      <option value="R">R^n</option>
      <option value="P">R_n[x]</option>
      <option value="M">m × n matrices</option>
    </select>
    {#if space.type === 'M'}
      <label>m <input type="number" min="1" max="3" bind:value={space.m} onchange={reset} /></label>
    {/if}
    <label>n <input type="number" min="1" max="6" bind:value={space.n} onchange={reset} /></label>
  </div>
{/snippet}

<header><div><h1>Matrix of a Linear Transformation</h1></div></header>

<main>
<div class="formula-layout">
  <section class="card">
  <h2>1. Choose T : V → W</h2>

  <div class="grid">
    {@render picker('Domain V', V)}
    {@render picker('Codomain W', W)}
  </div>

  <div class="row">
    <button class="secondary" onclick={loadDerivative}>Derivative example</button>
  </div>
  <div class="row">
    <button class="secondary" onclick={loadPermutation}>Permutation example</button>
  </div>
  <div class="row">
    <button class="secondary" onclick={loadNilpotent}>Nilpotent example</button>
  </div>
  <div class="row">
    <button class="secondary" onclick={loadTrace2by2}>Trace 2x2 example</button>
  </div>
  <div class="row">
    <button class="secondary" onclick={loadTrace3by3}>Trace 3x3 example</button>
  </div>

  <p class="muted">
    Line j holds the coefficients of T(j-th standard basis vector)
    in the standard basis of W. For matrices, go row by row.
  </p>

  <div class="formula-row">
    <div class="formula-input">
      <label>
        T on the standard basis - change these values in order to define
        <Tex math="T"/>.
        <textarea bind:value={T}></textarea>
      </label>
    </div>

    {#if outcome.data}
      <div class="general-formula">
        <h3>General formula</h3>
        <Tex display math={outcome.data.formula} />
      </div>
    {/if}
  </div>

  <div class="row formula-buttons">
    <button class="primary" onclick={() => (T = setToZero())}>
      Reset to Zero - Recommended
    </button>
  </div>
</section>

</div>

  <section class="card">
    <h2>2. Choose the bases</h2>
    <p class="muted">One basis element per line, as standard coefficients.</p>
    <div class="grid">
      <label>Basis B of V written as rows<textarea bind:value={B}></textarea></label>
      <label>Basis C of W written as rows<textarea bind:value={C}></textarea></label>
    </div>
    <div class="row">
      <button class="primary" onclick={() => (B = randomBasis(dim(V)))}>Random B</button>
      <button class="primary" onclick={() => (C = randomBasis(dim(W)))}>Random C</button>
      <button onclick={() => { B = identity(dim(V)); C = identity(dim(W)); }}>Standard bases</button>
    </div>
    {#if outcome.error}<div class="error" role="alert">{outcome.error}</div>{/if}
  </section>

  {#if outcome.data}
    <section class="card">
      <h2>General formula</h2>
      <Tex display math={outcome.data.formula} />

      <h2>Matrix of T from B to C</h2>
      <Tex display math={`[T]^{B}_{C} = ${matrix(outcome.data.result)}`} />

      <h2>Column by column</h2>
      {#each outcome.data.columns as col, j}
        <div class="box step">
          <Tex display math={`b_{${j + 1}} = ${show(V, col.b)}, \\quad T(b_{${j + 1}}) = ${show(W, col.image)}`} />
          <Tex display math={`[T(b_{${j + 1}})]_C = ${matrix(col.coords.map((c) => [c]))}`} />
        </div>
      {/each}
    </section>
  {/if}
</main>