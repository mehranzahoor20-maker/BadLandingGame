# Bad Landing

A scarf-wearing cat, eight rooftops and a suspiciously mobile exit. Reach the mint gate. Try to finish with zero falls.

Open index.html with game.js beside it. No install, build step, external assets or network needed. Use A/D or arrow keys to move, W, Up or Space to jump and R to retry. On touch screens hold a direction and tap Jump. Refreshing clears your run.

## Development

Edit rooms in game.js. Each entry contains a title, holes, spikes and an optional special rule. Each hazard uses [left, width, optional trigger X] in canvas pixels. The trigger uses the furthest distance reached in this attempt. Physics runs at 60 steps per second.

Run node test.cjs to replay the eight solutions and verify a fall. Update jump frames when changing layouts. This test stubs browser drawing and sound.

## Publish

Upload the extracted files together to the root of a public GitHub repository. Keep LICENSE with the project. For a playable site, enable GitHub Pages from the main branch root.

MIT licensed. All artwork and sounds are generated in game.js.
