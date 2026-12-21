<!-- +page.svelte in src/routes is the page served at "/" -->
<script>
  import Tex from '#lib/Tex.svelte';
  import {
    findCoordinates, matrix, column, num,
    entries, rowsOf, resizeBasis, randomVector, randomBasis
  } from '#lib/math.js';

  const examples = [
    { label: 'Standard basis', v: '3, -2', b: '1, 0\n0, 1' },
    { label: 'A different basis in R²', v: '5, 1', b: '1, 1\n1, -1' },
    { label: 'A basis in R³', v: '7, 4, 5', b: '1, 0, 1\n1, 1, 0\n0, 1, 1' },
    { 
  label: 'A cool example in R⁴', 
  v: '7, 4, 5, 3', 
  b: '1, 0, -1, 0\n1, 0, 0, -1\n0, 1, 0, -1\n0, 0, 1, -1' 
},
    { label: 'Fractional coordinates', v: '1, 2', b: '2, 0\n0, 3' }
  ];

  // $state makes a variable reactive: assigning to it updates the page.
  let vector = $state(examples[1].v);
  let basis = $state(examples[1].b); // what the textarea shows
  // The basis as last chosen by the user. Resizing always starts from this copy,
  // so shrinking the vector and growing it again brings your entries back.
  let savedBasis = examples[1].b;

  // Recalculates on every keystroke, so no "solve" button is needed.
  let outcome = $derived.by(() => {
    if (!vector.trim() && !basis.trim()) return {};
    try {
      return { result: findCoordinates(vector, basis) };
    } catch (e) {
      return { error: e.message };
    }
  });

  // Runs as you type in the vector box. bind:value has already updated `vector`.
  function fitBasis() {
    const n = entries(vector).length;
    if (n > 0) basis = resizeBasis(savedBasis, n); // an empty box changes nothing
  }

  function setBasis(text) {
    basis = savedBasis = text;
  }

  // Current dimension, used by the random buttons (2 if both boxes are empty).
  function newRandomVector() {
    vector = randomVector(rowsOf(basis).length || 2);
  }

  function newRandomBasis() {
    setBasis(randomBasis(entries(vector).length || 2));
  }

  function load(example) {
    vector = example.v;
    setBasis(example.b);
  }

  function clear() {
    vector = '';
    setBasis('');
  }

  // "(c1) b1 + (c2) b2 + ..."
      // 'v = ' + x.map((c, i) => `\\left(${num(c)}\\right) b_{${i + 1}}`).join(' + ');
      
  const combination = (x) =>
    'v = ' + x.map((c, i) => {
  const val = num(c);
  const isNegative = c < 0 || String(val).startsWith('-');
  
  return (i > 0 && isNegative)
    ? `\\left(${val}\\right) \\cdot b_{${i + 1}}`
    : `${val} \\cdot b_{${i + 1}}`;
}).join(' + ');

</script>

<!-- Adds to the document <head> -->
<svelte:head><title>Coordinates in an Ordered Basis</title></svelte:head>

<header>
  <div>
    <h1>Coordinates in an Ordered Basis</h1>
    <p>Enter a vector and an ordered basis to find the unique coefficients that express the vector in that basis.</p>
  </div>
</header>

<main>
  <section class="card">
    <h2>Set up your problem</h2>
    <p class="muted">Separate coordinates with commas or spaces. Put each basis vector on its own line, in order.</p>
    <div class="grid">
      <!-- bind:value is two-way binding between the textarea and the variable -->
      <label>Vector v<textarea bind:value={vector} oninput={fitBasis} spellcheck="false"></textarea></label>
      <label>Ordered basis B (one vector per line)<textarea bind:value={basis} oninput={() => (savedBasis = basis)} spellcheck="false"></textarea></label>
    </div>
    <div class="row">
      <button class="primary" onclick={newRandomVector}>Random vector</button>
      <button class="primary" onclick={newRandomBasis}>Random basis</button>
      <button onclick={clear}>Clear</button>
    </div>
    <div class="row examples">
      <span class="muted">Try an example</span>
      <!-- {#each} loops; the (ex.label) part is the key for each item -->
      {#each examples as ex (ex.label)}
        <button class="secondary" onclick={() => load(ex)}>{ex.label}</button>
      {/each}
    </div>
    {#if outcome.error}
      <div class="error" role="alert">{outcome.error}</div>
    {/if}
  </section>

  {#if outcome.result}
    <!-- {@const} names a value for use inside this block -->
<!-- {const ... = $derived(...)} names a reactive value for use inside this block -->
{const r = $derived(outcome.result)}
    <section class="card">
      <h2>Coordinates found in <Tex math={`\\mathbb{R}^{${r.n}}`} /></h2>
      <div class="grid">
        <div class="box">
          <h3>Coordinate vector</h3>
          <Tex display math={`[v]_B = ${column(r.x)}`} />
        </div>
        <div class="box">
          <h3>Linear combination</h3>
          <Tex display math={combination(r.x)} />
        </div>
      </div>
      <details open>
        <summary>How was it calculated?</summary>
        <p class="muted">Put the basis vectors into the columns of a matrix A, then solve Ac = v. The solution c is [v]<sub>B</sub>.</p>
        <Tex display math={`${matrix(r.A)} c = ${column(r.v)}`} />
        {#each r.steps as step}
          <div class="box step">
            {#each step.ops as op}<div><Tex math={op} /></div>{/each}
            <Tex display math={step.matrix} />
          </div>
        {/each}
        <p class="muted">The left side is now the identity matrix, so the last column gives the coordinates.</p>
      </details>
    </section>
  {/if}

  <section class="card">
    <h2>The key idea</h2>
<p>If <Tex math={'B = (\\boldsymbol{b}_1, \\dots, \\boldsymbol{b}_n)'} /> is an ordered basis, every vector <Tex math={'\\boldsymbol{v}'} /> has a unique representation. By definition we have</p>
<Tex display math={'\\boldsymbol{v} = \\lambda_1 \\boldsymbol{b}_1 + \\lambda_2 \\boldsymbol{b}_2 + \\cdots + \\lambda_n \\boldsymbol{b}_n = \\sum_{ i=1 } ^{ n } \\lambda_i \\boldsymbol{b}_i\\iff [v]_B = (\\lambda_1, \\lambda_2, \\dots, \\lambda_n)^{T} = \\begin{pmatrix} \\lambda_1 \\\\ \\lambda_2 \\\\ \\vdots \\\\ \\lambda_n \\end{pmatrix}'} />
    <p class="muted">Changing the basis changes the coordinates, not the vector itself. Order matters: swapping two basis vectors swaps the matching coordinates.</p>
  </section>
</main>

<footer class="muted">Built for exploring vectors, bases, coordinates, and hummus.</footer>
