import { START_PAGE, canGoBack, canGoForward, currentPage, goBack, goForward, goTo, startNav } from './browserNav';

const history = { kind: 'history' };
const article = (visitId) => ({ kind: 'article', visitId });

describe('browserNav', () => {
  it('starts on the start page, with nowhere to go back or forward to', () => {
    const nav = startNav();
    expect(currentPage(nav)).toEqual(START_PAGE);
    expect(canGoBack(nav)).toBe(false);
    expect(canGoForward(nav)).toBe(false);
  });

  it('goes back and forward through the pages shown', () => {
    let nav = goTo(goTo(startNav(), history), article('weather'));
    nav = goBack(nav);
    expect(currentPage(nav)).toEqual(history);
    expect(canGoForward(nav)).toBe(true);
    nav = goBack(nav);
    expect(currentPage(nav)).toEqual(START_PAGE);
    expect(goBack(nav)).toBe(nav);
    nav = goForward(goForward(nav));
    expect(currentPage(nav)).toEqual(article('weather'));
    expect(goForward(nav)).toBe(nav);
  });

  it('drops the pages forward of here on going somewhere new', () => {
    let nav = goTo(goTo(startNav(), history), article('weather'));
    nav = goTo(goBack(nav), article('football'));
    expect(currentPage(nav)).toEqual(article('football'));
    expect(canGoForward(nav)).toBe(false);
    expect(currentPage(goBack(nav))).toEqual(history);
  });

  it("doesn't add the page that's already up again", () => {
    const nav = goTo(startNav(), history);
    expect(goTo(nav, { kind: 'history' })).toBe(nav);
    expect(goTo(nav, { kind: 'search', query: 'a' }).index).toBe(2);
  });
});
