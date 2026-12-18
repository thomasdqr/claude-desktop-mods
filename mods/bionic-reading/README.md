# Bionic Reading

Bolds the first part of each word in Claude's replies, so the eye can skim them faster.

<p align="center">
  <img src="screenshot.png" alt="Text drawn by Bionic Reading: the start of each word in bold" width="560">
</p>

<p align="center"><sub>Sample text with the mod's own code applied, at the default Medium amount.</sub></p>

- **Finished replies only.** A reply that is still streaming is left alone, and gets bold
  starts as soon as it ends.
- **Code stays code.** Code blocks, inline code, headings and text already in bold are left
  as they are.
- **Any language.** Words are found by letter, so accented words (`préféré`) are cut whole.
- **Leaves no trace.** Switched off, every reply reads exactly as Claude wrote it. Claude's own
  text is never moved: the mod shows a bolded copy beside it, so Claude can keep updating it.

## Settings

| Setting | What it does | Default |
|---|---|---|
| Bold amount | How much of each word is bold: Light (about 30%), Medium (about 50%), Strong (about 70%) | Medium |

Tested on Claude 19.9903.
