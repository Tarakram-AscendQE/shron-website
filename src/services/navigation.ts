/** Browser navigation that the router does not handle, such as opening the visitor's email app. */
export function openExternal(href: string): void {
  window.location.href = href;
}
