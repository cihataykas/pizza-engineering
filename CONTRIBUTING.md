# Contributing

New episodes, better explanations, translations and drawings are all welcome. For a new episode, open an issue first and describe the pizza shop story in a few sentences. It is much easier to fix a story than an animation.

## What makes a good episode

1. **Start with a problem people can see.** The real name of the concept comes after the idea is clear.
2. **Stay in the shop.** The kitchen is the backend and the oven is something slow that you wait for. Keep these roles the same across episodes.
3. **Be correct.** Simple is good. Wrong is not. If a number is in the narration, take it from the same code that moves the drawing.
4. **Say where the pizza stops helping.** Every comparison breaks somewhere. Show where.
5. **Explain the idea, not the syntax.** Do not show code in the episode. A short example goes in `index.ts` and appears below the player.
6. **Keep it to about a minute and a half,** with short sentences.

## Build one

1. Copy an episode with a similar story, such as `src/episodes/backend/cache`, to a new folder for your concept.
2. Write `script.ts` first. Each line has an id, a length in seconds, and text in English and Turkish.
3. Put every word that is drawn in the picture in `words.ts`, also in English and Turkish.
4. Draw `Scene.tsx`. It receives `time` and must not keep any state of its own. Use `script.at('cue-id')` instead of typing seconds, so the timing still works when the script changes.
5. Reuse the parts in `src/shop`. If you need a new prop, add it there so that others can use it too.
6. Add your episode to its concept in `src/episodes/catalog.ts`. A new concept also needs an icon in `src/nav/icons.tsx`.
7. Look at every line at once on the contact sheet. Run `npm run dev` and open `/sheet.html?ep=backend/cache&lang=en`. Add `&at=0.3` to see an earlier moment of each line.
8. Run `npm run voice` to make the English voice. Do this again whenever you change an English line. If the model says a word wrong, add it to `SAY` in `tools/voice/generate.py`. After you change a Turkish line, run `npm run voice -- tr`; its words are in `SAY` in `tools/voice/turkish_text.py`. If you cannot run them, say so in your pull request.

An episode can have sound effects: a `sounds.ts` next to its script, like in `big-o`. Use few, only where the ear learns something, and give a sound the same meaning everywhere: `ding` is right, `bop` is wrong.

The smoke tests in `src/smoke.test.tsx` pick up your episode automatically. They only check that it is in its place, can be opened and drawn, and that the voice belongs to the script. Watch the whole episode yourself: is there time to read every line?

## Translate

The episodes are in ten languages. English and Turkish are in the episode folders. Every other language has one file per episode, such as `src/locales/es/backend/cache.json`, and its texts for the page are in `src/i18n.ts`. A text without a translation is shown in English.

The translations were made by AI and have not been read by native speakers yet, so corrections are very welcome. You only need to change the text in one file.

- Write for a 12-year-old. Say what the line means, not every word of it.
- Keep the name of the concept in English, as in the picture. Explain it in your language.
- Keep the numbers, and keep `{n}`: a number goes there.
- Words in the picture are in small boxes, so keep them short. Look at them with `/sheet.html?ep=backend/cache&lang=es`.

`npm test` checks that every topic has a file in every language. Lines that are missing in a file are shown in English. For a new language, add it to `src/engine/language.ts` and copy the folder of another language.

A new episode does not have to come with eight translations. Say in your pull request which languages are missing.

## Details that matter

- Never use color alone to tell things apart. Orders have a color and a number.
- Text inside the picture should be at least 20 units tall, so that it can be read on a phone.
- No image, video or animation files. Draw with SVG.

Run `npm run check` before you open a pull request.
