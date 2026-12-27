# Find your voice

A reimagined website for [InteractUp](https://interactup.in), a public speaking and leadership community. Made for the InteractUp Nexus National Hackathon, Round 1. This is a concept redesign and not the official site.

## The idea

InteractUp helps people go from nervous to heard, so the website does the same thing. One typeface runs from a whisper (thin and narrow) to full volume (heavy and wide). Your voice, or your pointer if you keep the microphone off, moves the stage, the lines and the letters.

## What you can do

| Page | Interactive parts |
| --- | --- |
| Home | What InteractUp is, a short 3D story, a pop-the-filler-words game, a cutaway theatre where every room is a page |
| About | Who it is for, how it works, what it costs, the core committee, volunteering, common questions, contact |
| Events | Six kinds of event with who, when, cost and how to join, then a first-person walk through a museum of past events |
| Practice | The way in to Speak and the Open Floor, plus My progress: first speech beside the latest, first-month plan, stamps |
| Speak | Solo practice in front of a 3D audience of 4, 12 or 120 that reacts to your voice, an explained score, a voiceprint poster, a dare link for a friend, certificate levels, a LinkedIn post builder |
| Open Floor | A first-person hall with five AI people. Talk to any of them, win a debate, join a group discussion with feedback, or tell a story together |
| Circles | Three questions that match you to a circle and write your first month, a draggable ring of 13 circles, the learning timer, an elevator pitch in a lift that climbs only while you talk |
| Colleges | Blind Commander: guide a blindfolded teammate by voice, buttons or arrow keys. Then a New Delhi immersion planner with a live cost |
| Companies | Mystery shopper: find five problems in a 3D shop. The findings start your project brief |

Circles are groups you stay in. Events are things you turn up to once. Each is described in one place only.

The site stands on its own and does not link to the current InteractUp website. Joining, event dates and certificate checks open WhatsApp or InteractUp's own Google Forms. There are no accounts: My progress is kept on the visitor's device. InteractUp has not published upcoming dates, so the site asks people to request the next one.

Site map, in the footer and the phone menu, opens the theatre from any page.

In the museum, scroll or use the left and right arrow keys to walk, and drag to look around. There are 19 posters and clips in four halls. "Show as a list" gives the same pieces without the walk.

The lift has three questions and 60 seconds. You can type instead of talking. At the end you can edit your words, save them as a card or send them on WhatsApp.

On the Open Floor, tap the floor or use the arrow keys to walk, and drag to look around. Speak or type to anyone. In a debate you get three turns, and people cross the floor only when you give them a reason. In a group discussion you speak four times, then see how often you gave reasons, built on others and brought people in. In the story relay you and the five take turns adding a line, and you can copy the finished story. The five people are invented AI characters, and the page says so. They use the same AI as Mika and have written replies for when it is off.

A velvet curtain opens between pages as you scroll, so the site reads as one night on stage. Five activities around the site each earn a stamp, and all five unlock a poster. Stamps and scores stay on the visitor's device. Dare links carry the topic and the score, which is not verified.

The audience reacts to how loud and steady the voice is, and to filler words the browser recognises. It does not judge meaning.

3D is used where it adds something: the stage, the audience, the Open Floor, the museum and the two games. The theatre map, the lift and the circle of seats are 2D drawings. The 3D scenes live in `src/stage`.

## Mika, the guide

Mika is the microphone from the front page, with a face. The button is in the bottom right corner of every page.

- **Says hello.** A speech bubble opens with the page and leaves when you scroll or close it.
- **Talk or type.** Mika answers aloud with captions, and the mouth follows the words. The stage and sound lines on the page move with the voice.
- **Goes with you.** Say "take me there" and Mika changes the page, then shrinks to a small card so you can see it.
- **Guided tour.** Six stops across the site.
- **Sends you to the right place.** Ask to practise an interview and Mika takes you to Leela on the Open Floor. Ask to pitch and you go to the lift.

Mika has two brains. With a free `GROQ_API_KEY` on the server, an open AI model (gpt-oss, run by Groq) writes the replies from the site's own fact sheet (`api/mika.ts`). Without a key, or if the service is down, Mika uses answers built into the page (`src/lib/mika.ts`). The panel says which one is in use.

Press `/` anywhere to open Mika.

## Run it

```bash
npm install
npm run dev
```

`npm run build` makes the site in `dist/` and writes the text of all nine pages into their HTML (`scripts/prerender.mjs`). `npm run build:single` makes one offline HTML file in `dist-single/`.

To try the AI locally, copy `.env.example` to `.env`, add your `GROQ_API_KEY` and run `npm run dev`.

## Deploy

Import the repository in Vercel and keep the detected Vite settings. `vercel.json` already sends each address to its ready-made page. On another host, serve `dist/`, send `/speak` to `speak.html` and so on, and send unknown paths to `index.html`.

To turn on Mika's AI, create a free key at https://console.groq.com/keys, add it as `GROQ_API_KEY` in the Vercel project's environment variables and deploy again. Stay on Groq's free plan and do not add a payment method. When the free limit is used up, Mika goes back to the built-in answers. `MIKA_MODEL` changes the model.

The microphone needs HTTPS, which Vercel provides.

## How it stays quick

```
Browser
  nine HTML pages   text and styles are already inside, readable before any script
  scene pictures    stand in for each 3D scene until it is ready
  app               React, the router, Mika
  pages             each one is its own file, fetched when needed
  3D scenes         fetched near the screen, removed when you leave. The two games wait for Play
  service worker    keeps all nine pages on the device after one visit (public/sw.js)
        |
Vercel edge         hashed files cached for a year, pictures for a week
        |
api/mika            checks origin, size and rate, tries a second model if the first is busy
        |
Groq                no answer? Mika uses the answers built into the page
```

- **Slow or metered internet.** Pages show text and pictures, and 3D downloads only when you press "Show in 3D". Every activity on the Open Floor works without it. Clips do not play by themselves, pages are not fetched ahead, and museum pictures load a few steps in front of you.
- **Simple phones.** `src/lib/device.ts` reads what the device reports and watches real frame times. Phones get 3D without reflections, and weak devices also lose shadows, with fewer pixels and about 30 pictures a second. Scrolling stays at full speed.
- **No connection.** After one visit all nine pages work, including ones you never opened, and a note says you are offline. If the AI does not answer in time, written replies take over. If a page file cannot load, there is a way to try again.
- **Every screen.** Sizes follow the visitor's own text size and grow together on large monitors. Checked from 320 to 3440 pixels wide, and on phones held sideways.

## Built with

React, TypeScript, Vite, Three.js, GSAP, Lenis, the Groq API and the Archivo variable font.

## Notes

- Audio is never stored. Speech becomes text in the browser, and some browsers use their own online service for that. Practice history stays on the device.
- With the AI on, what you say to Mika or to the people on the Open Floor is sent to Groq to write the reply. The site does not save it.
- Speech to text works best in Chrome and Edge. Other browsers can use the typed version.
- People who prefer reduced motion get a still version.
- Forms open WhatsApp with the message filled in.
- Figures, names, photos, posters and clips come from InteractUp's public website. Clips are shortened to 45 seconds.
- Map outline: [@svg-maps/india](https://www.npmjs.com/package/@svg-maps/india), CC BY 4.0.
