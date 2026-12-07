# ui-ux-pro-max — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```css
:root {
  --ground:  #F3EFEA;
  --ink:     #111110;
  --muted:   #6E6A63;
  --line:    rgba(17, 17, 16, 0.12);
  --accent:  #D9381E;
  --curtain: #111110;

  /* Fluid 12-Column Grid & Optical Display Type Scale */
  --cols: 12;
  --gutter: clamp(1rem, 1.6vw, 1.75rem);
  --pad: clamp(1.25rem, 3.5vw, 3.5rem);
  --t-mega: clamp(3.75rem, 1rem + 13.5vw, 15.5rem);
  --t-h1:   clamp(2.5rem, 1rem + 6.5vw, 7rem);
  --t-h2:   clamp(1.75rem, 0.8rem + 3.2vw, 3.75rem);
  --t-body: clamp(1rem, 0.92rem + 0.35vw, 1.2rem);
  --t-mono: 0.75rem;
}

/* Single global switch when scroll enters a dark section — updates Four-Corner Frame & nav automatically */
html.is-dark {
  --ground: #0D0D0C;
  --ink:    #F3EFEA;
  --muted:  #8A857D;
  --line:   rgba(243, 239, 234, 0.12);
}

.display-mega {
  font-size: var(--t-mega);
  line-height: 0.86;
  letter-spacing: -0.045em;
  margin-left: -0.06em; /* Optical left-edge alignment for capital glyphs */
  font-kerning: normal;
}

/* Descender clearance for overflow-clipped split-text lines (prevents clipping g, j, p, q, y) */
.split-line {
  overflow: hidden;
  padding-bottom: 0.08em;
  margin-bottom: -0.08em;
}
```
