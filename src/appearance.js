export const palette = ['#EAE5FA', '#E0EFFB', '#E3EDE4', '#FBE5D6', '#F5E1E8', '#FFF2CC', '#DBF1ED', '#F1E4F5'];

export function nextAppearance({ mode, colour }) {
  if (mode === 'white') {
    const available = palette.filter(value => value !== colour);
    return { mode: 'colour', colour: available[Math.floor(Math.random() * available.length)] };
  }
  return { mode: mode === 'colour' ? 'dark' : 'white', colour };
}

const appearanceActions = {
  white: ['🪄', 'Switch to a random colour'],
  colour: ['🌙', 'Switch to dark mode'],
  dark: ['⚪️', 'Switch to white mode'],
};

export function mountAppearance(root, key, allowed = palette, onChange) {
  const button = root.querySelector('.ew-appearance');
  let appearance;
  try { appearance = JSON.parse(localStorage.getItem(key)); } catch {}
  if (!appearance || !Object.hasOwn(appearanceActions, appearance.mode) ||
      (appearance.colour != null && !allowed.includes(appearance.colour))) {
    appearance = { mode: 'white' };
  }

  function apply(persist) {
    const [icon, label] = appearanceActions[appearance.mode];
    root.dataset.mode = appearance.mode;
    root.style.setProperty('--ew-colour', appearance.colour || palette[0]);
    button.textContent = icon;
    button.title = label;
    button.setAttribute('aria-label', label);
    if (persist) {
      try { localStorage.setItem(key, JSON.stringify(appearance)); } catch {}
    }
  }

  apply(false);
  button.addEventListener('click', () => {
    appearance = nextAppearance(appearance);
    onChange?.(appearance);
    apply(true);
  });

  return {
    get colour() { return appearance.colour; },
    set colour(value) {
      appearance.colour = value;
      apply(true);
    },
  };
}
