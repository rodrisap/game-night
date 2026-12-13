# 🎲 Game Night

Five daily games for you, your family and your friends. Everyone gets the same puzzles each day, and everyone can see each other's scores and answers.

| Game | How it works |
|---|---|
| 🎯 **Long Shot** | Name something in a category. The rarer your (real!) answer, the more points. |
| 🐝 **Hive Mind** | Same idea, but the most common answer wins. |
| ⏳ **Time Hop** | Guess the year five events happened. Closer = more points. |
| 🚩 **Flag Frenzy** | Ten flags, pick the right country. |
| 🌍 **Globe Drop** | Spin a 3D globe and tap where each country is. |

## How it's built (short version)

- `public/` is the website (plain HTML, CSS and JavaScript, no build step).
- `netlify/functions/` are four tiny server programs:
  - `grade` checks a word-game answer against the answer lists and scores it.
  - `today` tells the word games which three categories to show today.
  - `submit` saves scores for the other games.
  - `board` sends back everyone's scores and answers.
- `netlify/data/answers.mjs` has the answer lists: 110+ categories, each with lots of valid answers and how many people out of 100 would say each one. Answers are hidden on the server, so nobody can peek.
- Scores are saved in **Netlify Blobs** (free storage that comes with Netlify).
- **It costs nothing to run.** No AI service, no API key. Netlify's free plan is plenty for a group of friends.

Typos, plurals, capitals and accents are forgiven ("strawberies" counts as Strawberry). An answer that is correct but not on the list counts as wrong, so if you find one, add it to the list!

---

## Setup (about 5 minutes, no coding needed)

1. Go to <https://app.netlify.com> and choose **Sign up with GitHub**.
2. Click **Add new project → Import an existing project → GitHub**, and pick the **game-night** repository.
3. Leave all the settings as they are and click **Deploy**.
4. Optional but recommended: in Netlify open **Project configuration → Environment variables → Add a variable**, key `GROUP_CODE`, value a password for your group (e.g. `tacos2026`). Then **Deploys → Trigger deploy**. Now only people with the code can save scores.
5. Netlify gives you a link like `https://something.netlify.app` (rename it under **Project configuration → Change project name**). Send it to your sister and friends, with the group code. Each person types their name the first time.

---

## Changing things

Every time you push a change to GitHub, Netlify updates the site automatically in about a minute.

- **Add categories or answers:** edit `netlify/data/answers.mjs` (instructions at the top of the file).
- **Add history events:** edit `public/data/events.json` (`"e"` is the event, `"y"` is the year).
- **Change scoring:** look in `netlify/functions/grade.mjs` (word games) or each game's HTML file.

Or just ask Claude: *"Add 30 more fun categories"* and it will update the repo for you.

## Testing on your own computer (optional)
```bash
npm install
npx netlify-cli dev
```

## Credits
Country shapes: Natural Earth (public domain). Flags: [flag-icons](https://github.com/lipis/flag-icons) (MIT). 3D globe: [globe.gl](https://github.com/vasturiano/globe.gl) (MIT).
