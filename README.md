# Quant finance from zero

**Play:** https://alpha-analyst.github.io/quant-finance-games/

Two free browser games for people who know nothing about finance. Plain words, no quizzes, no sign-up, nothing to install. They work on a phone.

![Show your working: Meera Sanyal at her desk, with the first case files below](docs/story-office.webp)

## Show your working

This is the one to learn from. You work for Meera Sanyal, who runs a two-room numbers firm over a tea stall. A client walks in with a money problem. You try it by hand first, then see why the answer works, then use it in a meeting against someone who wants you to be wrong.

There are eight cases of three scenes each, in the order a beginner needs them.

| Week | Subject | The case |
|---|---|---|
| 1 | Probability and statistics | A taxi driver must sign a loan because of one nice number |
| 2 | Returns and risk | Every word in the brochure is true, and his money still shrank |
| 3 | Portfolio theory | One sister needs rain, the other needs sun, and there is one loan |
| 4 | Time series | Five lakh for a machine that is 95% accurate about yesterday |
| 5 | Stochastic processes | A boat builder whose cash moves like a coin toss, and must not touch zero |
| 6 | Derivatives pricing | A mango farmer wants a promise about the price. What is a promise worth? |
| 7 | Risk management | The trading desk never has a bad week. That is what worries the manager |
| 8 | Python | A fund that pays one per cent every month, and everyone is delighted except Meera |

Every chart is worked out live from the numbers in the story. The last case runs real, simple Python inside the page.

![A scene from case 3: 420 possible mixes of shares, gold and bonds, and the green line along their left edge](docs/story-scene.webp)

## Paisa City

A 3D driving game. You have your uncle's taxi and his ₹15,000 debt. There are eleven story jobs, and each has one money idea inside it, such as spreading risk, following a trend or deciding how big a bet to make.

It is more play than lesson. If you want to learn the subject, start with the other game.

![Driving the yellow taxi beside the river](docs/city.webp)

## On a phone

<p>
<img src="docs/story-phone.webp" alt="Show your working on a phone, held upright" height="380">
<img src="docs/city-phone.webp" alt="Paisa City on a phone, held sideways, with a joystick and pedals" height="230">
</p>

## Run it on your computer

You need [Node.js](https://nodejs.org) 18 or newer. There is nothing to build.

```bash
git clone https://github.com/Alpha-analyst/quant-finance-games.git
cd quant-finance-games
npm start
```

It prints an address to open in your browser.

## Change it

Everything is plain HTML, CSS and JavaScript.

| To change | Look in |
|---|---|
| The words, numbers and charts of a case | `show-your-working/game/case1-2.js` and the other case files. The comment at the top explains the format |
| How the pages look and move | `show-your-working/game/app.js` and `style.css` |
| The city, the cars and how they drive | `paisa-city/world/2-city.js`, `3-actors.js` |
| The story jobs | `paisa-city/world/5-story.js` |
| The 3D models and pictures | `paisa-city/tools`, which has its own [guide](paisa-city/tools/README.md) |

After a change, run the tests. They play both games in a hidden browser.

```bash
npm install
npx playwright install chromium
npm test
```

To run only some of them, name the game and a word: `npm run test:story -- cases`.

If you find a mistake in the finance or a sentence that is hard to follow, please open an issue. Both matter equally here.

## Good to know

- The people, firms and prices are made up. This is for learning and is not advice on what to buy.
- Your progress is saved only in your own browser. Clearing the browser's data clears it.
- Tested in Chromium at phone and desktop sizes. Not yet tested in Safari on an iPhone.
- Paisa City needs a phone or computer that can run 3D graphics.

## Licence

The code, words, drawings and vehicles are under the [MIT licence](LICENSE), so you can copy, change and share them. The people, a few photos and the 3D engine come from other open projects, listed in [THIRD_PARTY.md](THIRD_PARTY.md).
