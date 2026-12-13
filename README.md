# 🎲 Game Night

Five daily games for you, your family and your friends. Everyone gets the same puzzles each day, and everyone can see each other's scores and answers.

| Game | How it works |
|---|---|
| 🎯 **Long Shot** | Name something in a category. The rarer your (real!) answer, the more points. Claude judges it. |
| 🐝 **Hive Mind** | Same idea, but the most common answer wins. |
| ⏳ **Time Hop** | Guess the year five events happened. Closer = more points. |
| 🚩 **Flag Frenzy** | Ten flags, pick the right country. |
| 🌍 **Globe Drop** | Spin a 3D globe and tap where each country is. |

## How it's built (short version)

- `public/` is the website (plain HTML, CSS and JavaScript, no build step).
- `netlify/functions/` are three tiny server programs:
  - `grade` asks Claude whether a word-game answer is valid and how common it is.
  - `submit` saves scores for the other games.
  - `board` sends back everyone's scores and answers.
- Scores are saved in **Netlify Blobs** (free storage that comes with Netlify).
- Your Claude API key lives **only** on Netlify as a secret setting. It is never in the code or the website, so nobody can steal it.

### How the word games find answers and rarity
For each category of the day, Claude first writes a list of the ~25 answers people would most often give, with an estimate of how many people out of 100 would say each one. That list is saved, so every player is judged against the same list. Then each new answer is checked against it (valid? how common?). The same answer is never graded twice, so friends who say the same thing get the same score and you don't pay twice.

---

## Setup (about 15 minutes, no coding needed)

### 1. Get a Claude API key
1. Go to <https://console.anthropic.com> and sign up / sign in.
2. Add a little credit under **Billing** (e.g. $5). Each brand-new answer costs roughly a cent or two; repeated answers are free.
3. Tip: set a monthly **spend limit** under Billing so you can never spend more than you want.
4. Go to **API keys → Create key**, and copy it (it starts with `sk-ant-`). Keep it secret: don't paste it into code, GitHub or chats.

### 2. Put the site on Netlify (free)
1. Go to <https://app.netlify.com> and choose **Sign up with GitHub**.
2. Click **Add new project → Import an existing project → GitHub**, and pick the **game-night** repository.
3. Leave all the settings as they are and click **Deploy**.

### 3. Add your secret settings
In Netlify, open your project → **Project configuration → Environment variables → Add a variable**:

| Key | Value |
|---|---|
| `ANTHROPIC_API_KEY` | the key you copied in step 1 (tick "Contains secret values") |
| `GROUP_CODE` | a password for your group, e.g. `tacos2026` (optional but recommended, so strangers can't use your credits) |

Then go to **Deploys → Trigger deploy → Deploy project** so the new settings are used.

### 4. Play!
Netlify gives you a link like `https://something.netlify.app` (you can rename it under **Project configuration → Change project name**). Send it to your sister and friends, together with the group code. Each person types their name the first time.

---

## Changing things

Every time you push a change to GitHub, Netlify updates the site automatically in about a minute.

- **Add categories:** edit `public/data/categories.json`.
- **Add history events:** edit `public/data/events.json` (`"e"` is the event, `"y"` is the year).
- **Change scoring:** look in `netlify/functions/grade.mjs` (word games) or each game's HTML file.

You can also paste a file into Claude and ask, for example: *"Add 30 more fun categories for kids to this file"*.

## Testing on your own computer (optional)
```bash
npm install
npx netlify-cli dev          # needs ANTHROPIC_API_KEY in a .env file
MOCK_CLAUDE=1 npx netlify-cli dev   # or: fake grades, no API key needed
```

## Credits
Country shapes: Natural Earth (public domain). Flags: [flag-icons](https://github.com/lipis/flag-icons) (MIT). 3D globe: [globe.gl](https://github.com/vasturiano/globe.gl) (MIT).
