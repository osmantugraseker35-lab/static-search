/** Renk ve yazı tipini sayfadan alır; `--arabul-*` ile değiştirilir. */
export const STYLE = `
:host {
  --vurgu: var(--arabul-vurgu, light-dark(#ffe58a, #6b5600));
  --cizgi: var(--arabul-cizgi, color-mix(in srgb, currentColor 30%, transparent));
  --zemin: var(--arabul-zemin, Canvas);
  --soluk: var(--arabul-soluk, color-mix(in srgb, currentColor 75%, transparent));
  display: block;
}
:host(:not([sayfada])) { display: inline-block; }
* { box-sizing: border-box; }
label { display: block; margin-block-end: .35rem; }
input, button { font: inherit; color: inherit; }
input {
  width: 100%;
  min-height: 3rem;
  padding: .4rem .75rem;
  border: 2px solid currentColor;
  border-radius: var(--arabul-kose, 4px);
  background: var(--zemin);
  font-size: max(1em, 16px);
}
button {
  min-height: 2.5rem;
  padding: .3rem .85rem;
  border: 1.5px solid currentColor;
  border-radius: var(--arabul-kose, 4px);
  background: var(--zemin);
  cursor: pointer;
}
button:hover { background: var(--vurgu); }
:focus-visible { outline: 3px solid var(--arabul-odak, Highlight); outline-offset: 2px; }
.durum { min-height: 1.5em; margin: .5rem 0; color: var(--soluk); }
ol { margin: 0; padding: 0; list-style: none; }
li { padding-block: .75rem; border-block-start: 1px solid var(--cizgi); }
li a { color: inherit; font-weight: 700; text-underline-offset: .2em; }
.bolum { font-weight: 400; }
.bolum::before { content: ', '; }
li p { margin: .25rem 0 0; overflow-wrap: anywhere; }
mark { background: var(--vurgu); color: inherit; }
.fazlasi { margin-block-start: .75rem; }
[hidden] { display: none; }
dialog {
  width: min(44rem, calc(100vw - 2rem));
  max-height: min(44rem, calc(100dvh - 4rem));
  margin-block-start: 2rem;
  padding: 1rem 1.25rem 1.25rem;
  overflow-y: auto;
  border: 2px solid currentColor;
  border-radius: var(--arabul-kose, 4px);
  background: var(--zemin);
  color: inherit;
}
dialog::backdrop { background: rgb(0 0 0 / .45); }
.kapat { float: inline-end; }
dialog label { min-height: 2.5rem; align-content: center; }
`;
