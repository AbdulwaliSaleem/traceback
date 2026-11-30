<p align="center">
  <img src="https://raw.githubusercontent.com/AbdulwaliSaleem/traceback/main/public/traceback-logo.png" alt="traceback" width="420">
</p>

<p align="center">
  <b>the judge said Wrong Answer and left. traceback tells you why.</b>
</p>

<p align="center">
  <a href="https://traceback-pied.vercel.app"><b>try it live: traceback-pied.vercel.app</b></a>
</p>

---

## why I made this

i do competitive programming, and the worst part isn't the hard problems. it's when you write a clean O(n log n) solution, submit it, and get **WA on test 37**. no input, no hint, nothing.

then you spend the next hour making up edge cases by hand trying to figure out where your logic is off, and half the time the contest ends before you find it. i got tired of that, so i built **traceback**. it finds the input that breaks your code for you.

## how it works

you paste two solutions: your fast one that's getting WA, and a slow brute force you know is correct. then you pick what the input looks like. it can be a single integer, an array (`n` then `n` numbers), or a string (`n` then `n` characters from an alphabet you choose), and you set the ranges, lengths, number of tests and a seed.

hit **Run tests** and traceback generates random inputs and runs both programs on each one with real GCC. it stops at the first test where they disagree, whether your code printed a different answer, crashed, or timed out. that's your counterexample.

the failing input is usually big and messy, so then you hit **Minimize** and it cuts it down to the smallest input that still breaks your code. debugging a 3-number array is way easier than a 200-number one. and since the same seed always gives the same tests, any bug it finds is reproducible, so no more "but it worked on my machine".

## a quick example

say your solution squares a number and you stored it in an `int`. the brute force uses `long long`. traceback's first random test was 416501477, and the two outputs didn't match. that alone doesn't tell you much. after Minimize it came back with **46341**, which is the exact first number whose square doesn't fit in an `int`. that's the bug, basically handed to you.

<!-- TODO: swap this for a real bug traceback caught in one of your own submissions -->

## the parts I'm proud of

### voice commands

if you're too locked in to reach for the mouse, just talk to it. say "run tests" to start, "stop testing" to stop, "resume testing" to carry on from where it stopped instead of test #1, and "save session" to save everything. it only listens for those exact phrases, so background noise won't set anything off, and it's built on the browser's own Web Speech API with no extra libraries.

### the counterexample minimizer

finding a failing input is nice, but finding a *tiny* one is the real win. for arrays and strings it keeps deleting chunks and only keeps a cut if your code still fails the same way. in testing it took a 12-character failing string down to a single character. for a single integer it pushes the value toward 0 instead, which is how it found 46341 in the example above. it stops after 40 attempts so it doesn't eat the free judge's limits.

### everything saves itself (IndexedDB)

all your projects and test sessions are saved in your browser with native IndexedDB, no wrapper library and no server. that covers the code, the settings, the full report, every test row and the minimized counterexample, so you can refresh or close the tab and it's all still there. the database also has proper versioning, so when the schema changed, old data got migrated instead of wiped.

### the smaller stuff

you can stop a run and resume it later without starting over. there's a test explorer that scrolls through 10,000 rows smoothly, because only the rows on screen actually exist in the page (the virtual scrolling is hand-written). and the verdicts are clear about what went wrong: wrong answer, your code crashed, the brute force crashed, or the judge itself is having issues.

## what it's built with

it's a **Next.js 16** app (App Router, Turbopack) with **React 19**, **TypeScript** and **Tailwind CSS v4**. the editors are **Monaco**, the same one VS Code uses. code runs on **Judge0 CE** (GCC 14) through a small `/api/execute` route, storage is native **IndexedDB**, voice is the **Web Speech API**, and it's hosted on **Vercel**'s free tier. the whole thing cost $0.

## run it locally

```bash
git clone https://github.com/AbdulwaliSaleem/traceback.git
cd traceback
npm install
npm run dev
```

open http://localhost:3000 and that's it, no API keys needed. if you want your own Judge0 server instead of the public one, add `JUDGE0_URL=https://your-judge0-server` to a `.env.local` file.

## what's coming next

right now it's C++ only, but Python is next, then Java and others after that. i also want to support mixing languages, like checking a C++ solution against a Python brute force.

## worth knowing

the public Judge0 is free and shared, so it can get slow or rate limited, and runs of about 20 to 200 tests work best. voice needs Chrome or Edge and an internet connection, since the browser sends audio to its speech service, but the buttons always work. your data only lives in your browser, so it doesn't sync between devices and clearing site data deletes it.

---

<p align="center">
  built by a competitive programmer who got tired of guessing edge cases<br>
  <a href="https://github.com/AbdulwaliSaleem/traceback">github.com/AbdulwaliSaleem/traceback</a> · <a href="https://traceback-pied.vercel.app">traceback-pied.vercel.app</a>
</p>
