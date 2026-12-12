export type ClickModifiers = Pick<MouseEvent, "button" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey">;

/**
 * Tells whether a click is a plain left click, as opposed to one meant to open a new tab or window.
 * @param event - The click event, or any object carrying its button and modifier keys.
 * @returns True when the left button was used without Ctrl, Cmd, Shift or Alt.
 */
export function isPlainLeftClick(event: ClickModifiers): boolean {
  return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}
