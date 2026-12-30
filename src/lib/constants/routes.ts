/** Pages for signed-in people. The API checks every request on its own; this only decides where a visitor is sent. */
export const PRIVATE_ROUTES = ['/chat', '/dashboard', '/events', '/leaderboard', '/messages', '/profile', '/quiz', '/search', '/vocabulary'];

/** The paid plans stay hidden until they offer something more and can be paid for. */
export const SHOW_PLANS: boolean = false;

/** Pages that search engines should know. */
export const INDEXED_ROUTES = [
  '/', '/languages', '/languages/es', '/languages/en', '/languages/pt', '/resources', '/resources/textbooks', '/resources/videos',
  '/resources/articles', '/resources/links', '/news', ...(SHOW_PLANS ? ['/membership'] : []), '/about', '/contact', '/acknowledgments', '/privacy', '/terms',
];
