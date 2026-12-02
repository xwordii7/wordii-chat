
const icons = {
  email:[
    "#C084FC",
    '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>'
  ],
  phone:[
    "#34D399",
    '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>'
  ],
  calendar:[
    "#A78BFA",
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6M17 2v6M3 11h18"/>'
  ],

  account:[
    "#60A5FA",
    '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="9" r="3"/><path d="M6 18a6 6 0 0 1 12 0"/>'
  ],

  password:[
    "#C084FC",
    '<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 15v3"/>'
  ],

  protection:[
    "#34D399",
    '<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6z"/><path d="m8 12 3 3 5-6"/>'
  ],

  visibility:[
    "#22D3EE",
    '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'
  ],

  privacy:[
    "#A78BFA",
    '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>'
  ],

  blocked:[
    "#FB7185",
    '<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>'
  ],

  notifications:[
    "#FBBF24",
    '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4M3 3l2 2M21 3l-2 2"/>'
  ],

  appearance:[
    "#F472B6",
    '<path d="M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-4 2 2 0 0 1 1-4h3a2 2 0 0 0 2-2c0-4-4-8-9-8z"/><circle cx="7" cy="10" r="1"/><circle cx="11" cy="6" r="1"/><circle cx="16" cy="8" r="1"/>'
  ],

  storage:[
    "#818CF8",
    '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 4 18 4 18 0V5M3 12c0 4 18 4 18 0"/>'
  ],

  help:[
    "#38BDF8",
    '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 1-1 2-1 3M12 18h.01"/>'
  ],

  legal:[
    "#A78BFA",
    '<path d="M5 2h10l4 4v16H5zM14 2v5h5M8 12h8M8 16h8"/>'
  ],

  delete:[
    "#FF496C",
    '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>'
  ]
};

export function settingIcon(name) {
  const [color,shape] = icons[name] || icons.legal;

  const node = document.createElement("span");

  node.className = "settings-icon";
  node.style.color = color;
  node.style.background = color+"18";

  node.innerHTML = `
    <svg viewBox="0 0 24 24"
      width="23" height="23"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true">
      ${shape}
    </svg>
  `;

  return node;
}
