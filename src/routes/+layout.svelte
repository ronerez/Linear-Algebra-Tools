<script>
  // A layout wraps every page, so global styles are imported here.
  import 'katex/dist/katex.min.css';
  import '../app.css';

  // Svelte 5: `children` is the current page, passed in as a "snippet".
  let { children } = $props();
</script>

{@render children()}
