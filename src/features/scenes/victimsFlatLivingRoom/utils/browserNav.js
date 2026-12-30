// The laptop browser's back and forward: the pages it has shown ({ kind, visitId?, query? }) and which one is up
export const START_PAGE = { kind: "start" };

export const startNav = () => ({ pages: [START_PAGE], index: 0 });

export const currentPage = (nav) => nav.pages[nav.index];

const samePage = (a, b) => a.kind === b.kind && a.visitId === b.visitId && a.query === b.query;

// Going somewhere new drops anything forward of here, as a browser does
export const goTo = (nav, page) =>
  samePage(currentPage(nav), page) ? nav : { pages: [...nav.pages.slice(0, nav.index + 1), page], index: nav.index + 1 };

export const canGoBack = (nav) => nav.index > 0;
export const canGoForward = (nav) => nav.index < nav.pages.length - 1;

export const goBack = (nav) => (canGoBack(nav) ? { ...nav, index: nav.index - 1 } : nav);
export const goForward = (nav) => (canGoForward(nav) ? { ...nav, index: nav.index + 1 } : nav);
