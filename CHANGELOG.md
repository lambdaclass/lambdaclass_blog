# Changelog

- `sass/style.scss` was modified to style the buttondown email subscriber input form. The relevant rule is `.embeddable-buttondown-form`.
- Fixed the dark/light theme toggle. `sass/style.scss` now defines the colors in `dark-colors` and `light-colors` mixins, and `:root[data-theme="light"]` applies the light palette. Code blocks keep the dark palette in both themes because the highlighter inlines github-dark colors. `templates/base.html` now sets the theme in `<head>` to avoid a flash of the wrong theme: the saved choice if there is one, otherwise the OS `prefers-color-scheme` setting, which it keeps following until the visitor uses the toggle.
