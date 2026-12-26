# Find your voice

A reimagined website for [InteractUp](https://interactup.in), a public speaking and leadership community. Made for the InteractUp Nexus National Hackathon, Round 1. This is a concept redesign and not the official site.

## The idea

InteractUp helps people go from nervous to heard, so the website does the same thing. One typeface runs from a whisper (thin and narrow) to full volume (heavy and wide). Your voice, or your pointer if you keep the microphone off, moves the stage, the lines and the letters.

## What you can do

| Page | Interactive parts |
| --- | --- |
| Home | A 3D story in five scenes, a pop-the-filler-words game, a cutaway theatre where every room is a page |
| Speak | A 3D audience of 4, 12 or 120 that follows your voice, Turncoat mode, an explained score, a voiceprint poster, a dare link for a friend, the streak ladder, a LinkedIn post builder |
| Circles | Three questions that fill a 3D circle of seats and match you, a draggable ring of 13 circles, the learning timer, an elevator pitch in a lift that climbs only while you talk |
| Colleges | Blind Commander: guide a blindfolded teammate by voice, buttons or arrow keys. Then a New Delhi immersion planner with a live cost |
| Companies | Mystery shopper: find five problems in a 3D shop. The findings start your project brief |
| People | A first-person walk through a museum of past events, the core committee, volunteering, news |

The Map button in the header opens the theatre from any page.

In the museum, scroll or use the left and right arrow keys to walk, and drag to look around. There are 19 posters and clips in four halls. "Show as a list" gives the same pieces without the walk.

The lift has three questions and 60 seconds. You can type instead of talking. At the end you can edit your words, save them as a card or send them on WhatsApp.

A velvet curtain opens between pages as you scroll, so the site reads as one night on stage. One activity on each page earns a stamp, and five stamps unlock a poster. Stamps and scores stay on the visitor's device. Dare links carry the topic and the score, which is not verified.

The audience reacts to how loud and steady the voice is, and to filler words the browser recognises. It does not judge meaning.

The 3D scenes live in `src/stage`. They run only while on screen, and draw fewer pixels if a device is slow.

## Mika, the guide

Mika is the microphone from the front page, with a face. The button is in the bottom right corner of every page.

- **Talk or type.** Mika answers aloud with captions, and the mouth follows the words. The stage and sound lines on the page move with the voice.
- **Goes with you.** Say "take me there" and Mika changes the page, then shrinks to a small card so you can see it.
- **Guided tour.** Six stops across the site.
- **Practice.** A three-question job interview or founder pitch, with feedback after each answer.

Mika has two brains. With a free `GROQ_API_KEY` on the server, an open AI model (gpt-oss, run by Groq) writes the replies from the site's own fact sheet (`api/mika.ts`). Without a key, or if the service is down, Mika uses answers built into the page (`src/lib/mika.ts`). The panel says which one is in use.

Press `/` anywhere to open Mika.

## Run it

```bash
npm install
npm run dev
```

`npm run build` makes the site in `dist/`. `npm run build:single` makes one offline HTML file in `dist-single/`.

To try the AI locally, copy `.env.example` to `.env`, add your `GROQ_API_KEY` and run `npm run dev`.

## Deploy

Import the repository in Vercel and keep the detected Vite settings. `vercel.json` already sends every route to the app. On another host, serve `dist/` and send unknown paths to `index.html`.

To turn on Mika's AI, create a free key at https://console.groq.com/keys, add it as `GROQ_API_KEY` in the Vercel project's environment variables and deploy again. Stay on Groq's free plan and do not add a payment method. When the free limit is used up, Mika goes back to the built-in answers. `MIKA_MODEL` changes the model.

The microphone needs HTTPS, which Vercel provides.

## Built with

React, TypeScript, Vite, Three.js, GSAP, Lenis, the Groq API and the Archivo variable font.

## Notes

- Audio is never stored. Speech becomes text in the browser, and some browsers use their own online service for that. Practice history stays on the device.
- With the AI on, what you say to Mika is sent to Groq to write the reply. The site does not save it.
- Speech to text works best in Chrome and Edge. Other browsers can use the typed version.
- People who prefer reduced motion get a still version.
- Forms open WhatsApp with the message filled in. Login, Streak Arena and certificate checks link to the official site.
- Figures, names, photos, posters and clips come from InteractUp's public website. Clips are shortened to 45 seconds.
- Map outline: [@svg-maps/india](https://www.npmjs.com/package/@svg-maps/india), CC BY 4.0.
