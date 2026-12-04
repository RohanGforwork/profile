# profile

My personal site — live at **https://rohangforwork.github.io/profile/**

Static, no build step, no dependencies. Open `index.html` and it runs.

```
index.html          the whole page
assets/style.css    design tokens + layout
assets/main.js      point field, scroll reveals, nav state
.nojekyll           serve the files as they are
```

## Editing it

- **Projects** — each one is an `<a class="card">` block in `index.html`. Copy a
  block, change the number, title, blurb and repo link.
- **Colours and type** — the `:root` block at the top of `assets/style.css`.
  `--acc` is the accent; change that one value and the whole site follows.
- **Contact** — the buttons live at the bottom of `index.html`, in the `.cta` block.
  The email is a plain `mailto:`, so it is in the page twice: the `href` and the
  label. Change both.

Respects `prefers-reduced-motion`: the animation and reveals switch off for anyone
who has asked their system for less movement.
