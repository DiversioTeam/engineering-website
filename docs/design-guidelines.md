# Design and writing guidelines

**Applies to:** every page, story, picture and sentence on `engineering.diversio.com`, except the skill docs
(they're written in `agent-skills-marketplace`) and the text of reposted blog posts.

Read this before you add or change anything a visitor can see. `npm run build` checks the rules marked
**[build]** and fails if one is broken. The others need a person to look.

This lives here for now. If the design system gets a page for the engineering site, that page owns the design
rules, and this file keeps what only matters in this repo.

## What this site is for

1. **Engineering is more than our tools.** Show the product, its data, how we deploy, how we work and who does it.
   A tool is one part of that.
2. **Explain one real problem at a time.** What happened, why, what we changed and what it still can't do. Take it
   from the code, and don't publish a number that you can't trace to a commit, a pull request or a measurement.
3. **Build on what's there.** Don't replace something people can look at or use with text. If a visual page doesn't
   work, make it better.
4. **Every page counts.** People arrive on a shared link and not on the homepage. A page that's only text isn't done.

## Writing

Write like an engineer telling another engineer what happened. Say "we", and use plain words and normal sentences.

### Rules

1. **Headings name the subject.** "Picking ports for every worktree", not a verdict, a slogan or a riddle.
2. **Start with what happened.** Leave out sentences that only introduce the next one ("this is where it got
   interesting", "typing had a problem of its own", "this is how we built it"). **[build]** for the common ones.
3. **Stop when it's explained.** No punchline, moral or neat last sentence at the end of a section.
4. **Don't give every story the same order.** The site read like a template when each one went from problem to first
   version to "So now". Some can start with the bug, others with how it works today or with a measurement. At most
   one paragraph of a story starts with "So", and "first version" is in there at most once. **[build]** Don't turn
   "it used to", "now" and one last limitation into the next template.
5. **Use the real word.** "The lock", "the reviewer" or "the second deploy" is better than "the thing", "the one"
   or "somebody". Engineers know what a cache key is.
6. **Don't claim more than we know.** "Nobody can" and "never" are almost always wrong. Say what we saw, and what
   it doesn't cover.
7. **A number needs its unit and what it's compared to.** "From 327 seconds to 4, on the same machine." Use dates
   and not "a few days ago", people read this months later.
8. **Explain a name the first time it's on a page.** Rex is a terminal, Optimo is our app for HR teams, Pi is a
   small open source agent. People don't read the pages in order.
9. **A sentence has to work without the picture.** No "the ones up there".
10. **Show what we expect from each other with an example**, not with a value like "High ownership". If any other
    company could publish the sentence, it needs something that happened here, or it goes.
11. **We're "we".** Not "Diversio learned", also not in a post's summary. **[build]**
12. **No em dashes, emoji, emoticons, or exclamation marks in a story's text.** **[build]**
13. **No marketing words**, like "seamless", "leverage" or "10x". The list is in `scripts/check-writing.mjs`. **[build]**
14. **Go easy on "quite", "a bit", "really" and "just".** At most three in a story. **[build]** "If … then" rarely
    needs the "then", at most two in a story. **[build]**
15. **Canadian spelling with everyday words.** "Colour" and "behaviour", but "learned" and not "learnt".
16. **One fact, the same words everywhere.** If hosted CI is "mostly" for deployments on one page, it isn't "only" on
    another.

### Characters

Our tools' logos talk in the demos. They use the first person and say what they did or what they see. No jokes at
someone's expense, and no sarcasm. One small aside in a demo is fine, a joke after every click isn't.

### Examples

| Not this | This | Why |
| --- | --- | --- |
| It never merges | One of us reads it and decides if it gets merged | A verdict, and it doesn't say who does it |
| It took three attempts | We fixed this more than once. First we ignored our own comment, then… | Says what the attempts were |
| In Python, the spaces are the code. | That also accepted Python code which had lost its indentation. | A punchline |
| High ownership beats waiting | Fixing a problem you notice | A slogan |
| How Diversio solved context switching | We put our repositories into one workspace | Sounds like a press release |
| A copy that nobody can touch | A separate copy. The checks can still change it, and then the run stops. | It wasn't true |

### Before you publish

Read the page from top to bottom, then the pages around it. Most problems with our writing only show up when you
read five stories in a row, because each of them looks fine alone. Compare every claim with the code again, also
after somebody only changed the wording.

## Colour

Use the tokens in `src/styles/global.css`. Don't add a hex value for something that has a token.

| Token | Value | Use |
| --- | --- | --- |
| `--purple` | `#5b34e9` | Things you can click. Don't use it as decoration in text |
| `--ink` | `#231052` | Text, and the dark sections |
| `--wash` | `#e3e3ff` | Light purple sections and headers |
| `--mist` | `#f5f4fb` | Quiet sections and cards |
| `--lime` | `#dce973` | Open source |
| `--lilac` | `#e5aef6` | Internal |
| `--tangerine` | `#ffd861` | What's happening right now, and focus rings on dark |

An outline without a fill means retired. Colour alone never carries the meaning, there's always a word or a shape
with it. Text has at least 4.5 to 1 contrast, and large text and controls at least 3 to 1.

## Type and layout

- Plus Jakarta Sans for headings, Noto Sans for text, JetBrains Mono for code. They're served from this site.
- Story text is 18px or more, in the `.story` column of `src/styles/story.css`. Labels aren't smaller than 12px.
- Anything you can tap is at least 44px high.
- Lay things out on the page itself. A card is for something that belongs together, not for every paragraph.
- Dark and light sections take turns, so a long page has places to rest.
- A page never scrolls sideways. A wide diagram can scroll inside its own box, or gets a different layout for phones.

## Logos and characters

- Use the real logo of a technology, on a white tile (`StackLogo`). Don't redraw or recolour one, and don't use an
  icon that only looks similar.
- Our own tools have a character each, drawn by `scripts/logos/generate.py`. A new tool gets one in the same style
  before it gets a page.
- Everything we mention often on the site is on the `/systems` map, including the languages.

## Motion

"Everything we draw should be alive by default" is the idea behind this site. Alive means that it reacts to what
you do and shows how something works. It isn't decoration that keeps moving.

- Characters notice the pointer and react when you poke them.
- A demo waits until you start it. Recordings and clips have controls and don't play by themselves. **[build]** for
  videos.
- Movement explains cause and effect. If you'd learn the same without it, leave it out.
- With reduced motion a demo still works and shows its result, without the movement in between. The text never
  depends on a demo.
- Movement stops when it's off the screen.

## Demos in stories

- Each story has something to try, in an `<Exhibit>`. **[build]**
- It follows the rules of the real code. If the code goes up port by port, then the demo does too.
- You can see what goes wrong and what we changed, and choose between them.
- Made-up data is labelled as made up.
- The demo's styles start with the demo's own class. A bare `li { … }` also changes the list in the text. **[build]**

## Sharing

Every page can be shared on LinkedIn or X and gets a picture of its own.

- Its title, description and picture belong to that page only. **[build]**
- The title says what the page is about without the site's name around it.
- At most 16 logos fit on a picture. **[build]**
- Open the picture in `dist/og/` when you've changed a title, a character or a logo.

## What we don't show

Client names, real survey answers, people's names without asking them, hostnames, account ids, credentials, links
to private repositories, or details that would help someone get in. The build looks for some of these in recordings and links, and a person has to
look at the rest. See [content-governance.md](content-governance.md).

## Before you call it done

1. `npm run build` passes.
2. You've looked at every page you changed, at about 390px, 1200px and 1440px wide. Widths in between are where
   labels start to run into each other.
3. You've used every button in a demo you changed, also with the keyboard and with reduced motion.
4. You've tried it in Firefox and Safari too.
5. You've opened the share picture.
6. Someone who didn't write it has read it. Another model counts for finding repeated phrases, but check its
   findings against the page before you change anything.
