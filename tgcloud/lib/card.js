import { MIN_DAY, MAX_DAY, describe } from './dates.js';

const copy = (text, label = text) => ({ text: label, copy_text: { text } });
const go = (text, day) => ({ text, callback_data: `day:${day}` });

/** The date message: its text and buttons. Every button carries its own day, so nothing is stored. */
export function card(day) {
  const { gregorian, jalali, both, weekday } = describe(day);
  return {
    text: `${weekday}\n<code>${both}</code>`,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [copy(both, `📋 ${both}`)],
        [copy(gregorian), copy(jalali)],
        [
          go('◀ Prev', Math.max(day - 1, MIN_DAY)),
          { text: 'Today', callback_data: 'today' },
          go('Next ▶', Math.min(day + 1, MAX_DAY)),
        ],
      ],
    },
  };
}

/** Day number asked for by a button, or null if the data is not ours. */
export function dayFromButton(data, now) {
  if (data === 'today') return now;
  const match = /^day:(-?\d{1,6})$/.exec(data ?? '');
  if (!match) return null;
  const day = Number(match[1]);
  return day >= MIN_DAY && day <= MAX_DAY ? day : null;
}
