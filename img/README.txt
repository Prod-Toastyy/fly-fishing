FLY FISHING - IMAGE DROP FOLDER
===============================
Drop PNGs here. The game tries the PNG first and falls back to an emoji if the file is missing.

img/fish/   one PNG per species, named by species id, e.g. pond_bluegill.png (see FISH_PROMPTS.md)
img/bait/   one PNG per bait id, e.g. worm.png
img/boats/  one PNG per boat tier id, e.g. rowboat.png

Spec:
- 512x512, transparent background (PNG), fish centered with a small margin
- Side view, facing RIGHT
- Same art style + lighting for the whole set
- Tip: generate on a flat #00FF00 background and run through a background remover.
  Checkerboards/white "fake transparency" will show up in game.
- Undiscovered fish in the book are drawn as silhouettes with a CSS filter, no extra art needed.
- Shiny/trophy fish are a CSS hue-rotate + glow on the same image.
