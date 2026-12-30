/** Pages for signed-in people. The API checks every request on its own; this only decides where a visitor is sent. */
export const PRIVATE_ROUTES = ['/chat', '/dashboard', '/events', '/leaderboard', '/messages', '/profile', '/quiz', '/search', '/vocabulary'];

/** The paid plans stay hidden until they offer something more and can be paid for. */
export const SHOW_PLANS: boolean = false;

const PLAN_ROUTES = SHOW_PLANS ? ['/membership', '/checkout'] : [];

/** Pages that search engines should know. */
export const INDEXED_ROUTES = [
  '/', '/languages', '/languages/es', '/languages/en', '/languages/pt', '/resources', '/resources/textbooks', '/resources/videos',
  '/resources/articles', '/resources/links', '/news', ...(SHOW_PLANS ? ['/membership'] : []), '/about', '/contact', '/acknowledgments', '/privacy', '/terms',
];

/** Every page there is. src/proxy.ts answers 404 to the rest, and test/routes.test.ts checks that none is missing. */
export const ALL_ROUTES = [...INDEXED_ROUTES, ...PRIVATE_ROUTES, ...PLAN_ROUTES, '/login', '/register', '/forgot-password', '/reset-password'];
