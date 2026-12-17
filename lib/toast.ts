/** The page's notifications: any part says what happened, the Toaster shows it. */
export const TOAST_EVENT = "aethera:toast";

export function toast(text: string): void {
  window.dispatchEvent(new CustomEvent<string>(TOAST_EVENT, { detail: text }));
}
