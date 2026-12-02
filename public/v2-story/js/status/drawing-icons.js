const paths = {
  undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12"/>',
  redo:'<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12"/>',
  pen:'<path d="m13 6 5 5M4 20l5-1L21 7l-5-5L4 14z"/>',
  highlighter:'<path d="m4 17 3 3 4-4-3-3z"/><path d="m8 13 9-9 5 5-9 9z"/><path d="M3 22h10"/>',
  neon:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
  eraser:'<path d="m4 13 9-9a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-8 8H9z"/><path d="m8 9 9 9M13 20h9"/>',
  done:'<path d="m5 12 4 4L19 6"/>'
};

export function drawingIcon(name) {
  return `<svg viewBox="0 0 24 24"
    fill="none" stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round">
    ${paths[name] || ""}
  </svg>`;
}
