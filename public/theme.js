// Runs before the first paint so the page never flashes in the wrong colours
document.documentElement.classList.toggle('dark',
  (localStorage.getItem('daisu-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark');
