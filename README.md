# InteractUp, redesigned

**Find your voice.** A new website for InteractUp, a public speaking and leadership community, where visitors can start practising in the first minute.

### [Open the live website](https://interact-up-two.vercel.app/)

[![Watch the 4-minute demo video](docs/demo-video.jpg)](https://drive.google.com/file/d/11_S20-_onjyac0JA6998XAciscrtVl-S/view)

Want every feature? [Watch the full 19-minute tour](https://drive.google.com/file/d/1X5-pvUMQuMS_2HhIsaWzbcc_oUE4P2pr/view).

Made for the InteractUp Nexus National Hackathon, Round 1. This is a concept redesign and not the official site.

## Before and after

| Original site | Our redesign |
| --- | --- |
| ![The original InteractUp home page](docs/before.jpg) | ![The redesigned home page](docs/home.jpg) |

The original site has real substance. But a first-time visitor meets eleven menu items and a lot to read before knowing what to do first. We kept what InteractUp offers and changed how people meet it.

| | Original site | Our redesign |
| --- | --- | --- |
| **First step** | A motto and three buttons | "Practise speaking now", on a stage that moves with your voice |
| **Finding things** | A side menu with 11 items | A short menu, a map, one plain list of everything, and a guide you can talk to |
| **Speaking booth** | A 30-second round with a scorecard | A 3D audience that reacts, and a score with every point explained |
| **Levels** | A simulator with win and lose buttons | Levels earned with real scores, and a practice certificate |
| **Practice with others** | A WhatsApp group | The WhatsApp group, plus a hall of five characters to practise with |
| **Past events** | A photo and video gallery | A museum you walk through, also available as a list |

## What you can do

### Open Floor: practise with five characters

![In a debate, a character crosses the floor after hearing a good reason](docs/debate.webp)

Walk into a hall and talk, by voice or by typing. Take a mock interview, win a debate, join a group discussion or tell a story together. In a debate, people cross the floor only when you give them a reason. Every activity ends with what worked and what to try next.

### Every page has something to try

| | |
| --- | --- |
| ![Speaking to a 3D audience](docs/speak.jpg)<br>**Speak.** Talk for 30 seconds to an audience of 4, 12 or 120 that reacts to your voice. | ![A speaking score with each point explained](docs/score.jpg)<br>**Your score.** Every point is explained. Good scores earn levels, a certificate and blocks on the Streak Arena map. |
| ![Three questions that find a circle](docs/circles.jpg)<br>**Circles.** Answer three questions to find your group, or browse all 13. | ![A startup pitch in a lift](docs/pitch.jpg)<br>**Lift pitch.** Pitch a startup idea in 60 seconds. The lift climbs only while you talk. |
| ![Guiding a blindfolded teammate](docs/colleges.jpg)<br>**Colleges.** Guide a blindfolded teammate by voice, then plan a New Delhi study trip with a live starting price. | ![Finding problems in a 3D shop](docs/companies.jpg)<br>**Companies.** Play mystery shopper, then turn the findings into a project brief. |
| ![Walking through the museum](docs/museum.jpg)<br>**Museum of past nights.** Walk past posters and clips from real InteractUp events. | ![Mika, the guide, answering a visitor](docs/mika.jpg)<br>**Mika, the guide.** Ask anything, aloud or by typing, and Mika takes you to the right page. |

The **About** page has the mission, impact numbers, the team, volunteering and the internship. The **Map** button shows the whole site as one theatre, where every room is a page.

<details>
<summary><b>More about each activity</b></summary>

**Museum.** In the museum, scroll or use the left and right arrow keys to walk, and drag to look around. There are 19 posters and clips in four halls. "Show as a list" gives the same pieces without the walk.

**Lift pitch.** The lift has three questions and 60 seconds. You can type instead of talking. At the end you can edit your words, save them as a card or send them on WhatsApp.

**Open Floor.** Tap the floor or use the arrow keys to walk, and drag to look around. Speak or type to anyone. In a debate you get three turns, and people cross the floor only when you give them a reason. In a group discussion you speak four times, then see how often you gave reasons, built on others and brought people in. In the story relay you and the five take turns adding a line, and you can copy the finished story. The five people are invented AI characters, and the page says so. They use the same AI as Mika and have written replies for when it is off.

**Stamps.** A velvet curtain opens between pages as you scroll, so the site reads as one night on stage. One activity on each page earns a stamp, and five stamps unlock a poster. Stamps and scores stay on the visitor's device. Dare links carry the topic and the score, which is not verified.

**Audience.** The audience reacts to how loud and steady the voice is, and to filler words the browser recognises. It does not judge meaning.

</details>

<details>
<summary><b>More about Mika</b></summary>

- **Says hello.** A speech bubble opens with the page and leaves when you scroll or close it.
- **Talk or type.** Mika answers aloud with captions, and the mouth follows the words. The stage and sound lines on the page move with the voice.
- **Goes with you.** Say "take me there" and Mika changes the page, then shrinks to a small card so you can see it.
- **Guided tour.** Six stops across the site.
- **Sends you to the right place.** Ask to practise an interview and Mika takes you to Leela on the Open Floor. Ask to pitch and you go to the lift.

Mika has two brains. With a free `GROQ_API_KEY` on the server, an open AI model (gpt-oss, run by Groq) writes the replies from the site's own fact sheet (`api/mika.ts`). Without a key, or if the service is down, Mika uses answers built into the page (`src/lib/mika.ts`). The panel says which one is in use.

Press `/` anywhere to open Mika.

</details>

## Built with

| Part | Tools |
| --- | --- |
| Pages | React, TypeScript, Vite |
| 3D and motion | Three.js, GSAP, Lenis |
| Voice | The browser's speech recognition and speech voices |
| Live replies | Groq API, called from a Vercel function |
| Type | Archivo variable font |
| Hosting | Vercel |

3D is used where it adds something: the stage, the audience, the Open Floor, the museum and the two games. Those scenes live in `src/stage`. The theatre map, the lift and the circle of seats are 2D drawings.

## Run it

```bash
npm install
npm run dev
```

`npm run build` makes the site in `dist/` and writes the text of all seven pages into their HTML (`scripts/prerender.mjs`). `npm run build:single` makes one offline HTML file in `dist-single/`.

To try the AI locally, copy `.env.example` to `.env`, add your `GROQ_API_KEY` and run `npm run dev`.

<details>
<summary><b>Deploy it</b></summary>

Import the repository in Vercel and keep the detected Vite settings. `vercel.json` already sends each address to its ready-made page. On another host, serve `dist/`, send `/speak` to `speak.html` and so on, and send unknown paths to `index.html`.

To turn on Mika's AI, create a free key at https://console.groq.com/keys, add it as `GROQ_API_KEY` in the Vercel project's environment variables and deploy again. Stay on Groq's free plan and do not add a payment method. When the free limit is used up, Mika goes back to the built-in answers. `MIKA_MODEL` changes the model.

The microphone needs HTTPS, which Vercel provides.

The build writes a description for each page, `robots.txt`, `sitemap.xml` and full addresses for link previews. On Vercel it finds the address by itself. For a custom domain or another host, set `SITE_URL`, for example `SITE_URL=https://example.org`, and build again.

</details>

## Ready for real use

- **Slow internet.** Text and pictures come first, and 3D loads only if you ask for it.
- **Simple phones.** 3D gets lighter by itself, and scrolling stays smooth.
- **No connection.** After one visit, all seven pages still open.
- **No live replies.** If the reply service is down, built-in replies take over and every activity still finishes.
- **Every screen.** Checked from 320 to 3440 pixels wide. People who prefer less motion get a still version.

<details>
<summary><b>How it stays quick</b></summary>

```
Browser
  seven HTML pages  text and styles are already inside, readable before any script
  scene pictures    stand in for each 3D scene until it is ready
  app               React, the router, Mika
  pages             each one is its own file, fetched when needed
  3D scenes         fetched near the screen, removed when you leave. The two games wait for Play
  service worker    keeps all seven pages on the device after one visit (public/sw.js)
        |
Vercel edge         hashed files cached for a year, pictures for a week
        |
api/mika            checks origin, size and rate, tries a second model if the first is busy
        |
Groq                no answer? Mika uses the answers built into the page
```

- **Slow or metered internet.** Pages show text and pictures, and 3D downloads only when you press "Show in 3D". Every activity on the Open Floor works without it. Clips do not play by themselves, pages are not fetched ahead, and museum pictures load a few steps in front of you.
- **Simple phones.** `src/lib/device.ts` reads what the device reports and watches real frame times. Phones get 3D without reflections, and weak devices also lose shadows, with fewer pixels and about 30 pictures a second. Scrolling stays at full speed.
- **No connection.** After one visit all seven pages work, including ones you never opened, and a note says you are offline. If the AI does not answer in time, written replies take over. If a page file cannot load, there is a way to try again.
- **Every screen.** Sizes follow the visitor's own text size and grow together on large monitors. Checked from 320 to 3440 pixels wide, and on phones held sideways.

</details>

## Privacy and limits

- The site never stores audio. Scores and stamps stay on the visitor's device.
- Speech becomes text in the browser, and some browsers use their own online service for that. What you say to Mika or the Open Floor characters is sent to Groq to write the reply.
- Speech to text works best in Chrome and Edge. Typing works everywhere.
- The score measures pace, filler words, pauses and staying on topic. It does not judge how good the idea is.
- Practice levels and certificates are for this site only. They are not official InteractUp certificates.
- Forms open WhatsApp or a sign-up form. There is no database behind the site yet.

## Credits

Figures, names, photos, posters and clips come from InteractUp's public website. The map outline is [@svg-maps/india](https://www.npmjs.com/package/@svg-maps/india), CC BY 4.0.
