<!-- <script>
  // A layout wraps every page, so global styles are imported here.
  import 'katex/dist/katex.min.css';
  import '../app.css';

  // Svelte 5: `children` is the current page, passed in as a "snippet".
  let { children } = $props();
</script>

{@render children()} -->


<script>
  import { resolve } from '$app/paths';
  import 'katex/dist/katex.min.css';
  import '../app.css';
  let { children } = $props();
</script>

<nav style="padding: 8px 22px"><a href={resolve('/')}>All demos</a></nav>
{@render children()}