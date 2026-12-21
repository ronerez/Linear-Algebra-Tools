<!-- Reusable component: <Tex math="x^2" /> or <Tex math="x^2" display /> -->
<script>
  import katex from 'katex';

  // $props() declares the component's inputs (like React props).
  let { math, display = false } = $props();

  // $derived recomputes whenever the values it reads change.
  let html = $derived(katex.renderToString(math, { displayMode: display, throwOnError: false }));
</script>

<!-- {@html} inserts raw HTML. Only pass it trusted strings; here, KaTeX output. -->
{@html html}
