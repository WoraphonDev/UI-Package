/* Trips demo: the "Saved" page lives in its own file, so its code is fetched only when it is needed. */
export default {
  head: () => ({ title: 'Saved', sub: 'This page’s code came in its own small file, the first time it was needed.' }),
  body: () => `<div class="gk-card fd-detail"><p class="fd-about">Nothing saved yet. Open a place and save it to see it here.</p></div>`,
};
