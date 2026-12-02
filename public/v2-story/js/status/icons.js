const icons = {
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  camera:'<path d="M4 6h4l2-3h4l2 3h4a2 2 0 0 1 2 2v11H2V8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
  text:'<path d="M4 5h16M12 5v15M8 20h8"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 18 6-6 4 4 4-5 4 4"/>',
  video:'<rect x="3" y="5" width="13" height="14" rx="3"/><path d="m16 10 5-3v10l-5-3"/>',
  music:'<path d="M9 18V5l12-3v13"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="18" cy="15" rx="3" ry="3"/>',
  sticker:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M7 14q5 6 10 0M8 9h1m6 0h1"/>',
  draw:'<path d="m4 16 13-13 4 4L8 20l-5 1Z"/>',
  effects:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',
  layout:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M12 12h9"/>',
  crop:'<path d="M6 2v16h16M2 6h16v16"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/>',
  star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15"/>'
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true">
    ${icons[name] || ""}
  </svg>`;
}
