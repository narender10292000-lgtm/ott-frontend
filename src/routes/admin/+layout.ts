// The admin runs only in the browser: the sign-in token lives in this tab, so the server
// can't render signed-in pages, and admin data never ends up in server-rendered HTML.
export const ssr = false;
export const prerender = false;
