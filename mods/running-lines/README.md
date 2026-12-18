# Running Lines

In the Code tab, Claude sums up a turn's tool calls in one grey line, such as "Edited
notes.md, ran 2 commands, 1 still running", with a faint shimmer while work runs. This mod
makes that line stand out until the work finishes: a bolder color, a stronger shimmer and a
pulsing dot.

<p align="center">
  <img src="screenshot.png" alt="A Code-tab transcript with Running Lines: the summary line's '1 still running' in bold orange with a pulsing dot" width="560">
</p>

## Settings

| Setting | What it does | Default |
|---|---|---|
| Color | Claude orange, or the full text color | Claude orange |
| Pulsing dot | A pulsing dot before the line | On |

It finds the line by its text ("still running"), outside message text, because the Code tab's
class names change between Claude versions. It never touches message text, the sidebar or the
message box. Tested on Claude 18.19841.
