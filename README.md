# Jalali Date Bot

A Telegram bot that copies today, or any other day, in Gregorian and Jalali with one tap:

```
2026-12-23 | 1405-10-02
```

**Bot:** [@JalaliDateBot](https://t.me/JalaliDateBot) · **Home page:** [amirhp-com.github.io/jalali-date-bot](https://amirhp-com.github.io/jalali-date-bot/)

[![The home page, with a calendar leaf showing 2 Dey 1405 and 23 December 2026](site/preview.png)](https://amirhp-com.github.io/jalali-date-bot/)

## Use it

| Send | Get |
|---|---|
| `/today` | Today's date, by Tehran time |
| `2026-12-23` | That day, with its Jalali date |
| `1405-10-02` | That day, with its Gregorian date |

Slashes, dots and Persian digits work too (`۱۴۰۵/۱۰/۰۲`). Dates from 1900 to 2100 are covered.

Each date comes with these buttons:

| Button | Does |
|---|---|
| `📋 2026-12-23 \| 1405-10-02` | Copies both dates |
| `2026-12-23`, `1405-10-02` | Copies one date |
| ◀ Prev, Today, Next ▶ | Changes the day in the same message |

The bot has no database and stores nothing about the people who use it.

## Run your own

The bot runs on [Telegram Serverless](https://core.telegram.org/bots/serverless), so it needs no server.
You need Node.js 22 or newer.

1. Create a bot in [@BotFather](https://t.me/BotFather), then turn on **Serverless** in its settings.
2. Deploy the code. `login` asks for the token under **Serverless → CLI Access**.

```sh
git clone https://github.com/amirhp-com/jalali-date-bot
cd jalali-date-bot
npm install
npx tgcloud login
npx tgcloud push
```

## Code

| Path | What it is |
|---|---|
| `tgcloud/lib/dates.js` | Date conversion and parsing, with no dependencies |
| `tgcloud/lib/card.js` | The date message and its buttons |
| `tgcloud/handlers/` | Replies to messages and button presses |
| `index.html`, `site/` | The home page, which uses the same `dates.js` |

`npm test` checks every day from 1900 to 2100 against the Persian calendar built into Node.js.

## Related

[jalaliDate-macOS](https://github.com/blackswandevcom/jalaliDate-macOS), the menu bar app this bot is based on.

## License

MIT © 2026 [AmirhpCom](https://amirhp.com). The fonts in `site/fonts` are under the SIL Open Font License.
Not affiliated with Telegram.
