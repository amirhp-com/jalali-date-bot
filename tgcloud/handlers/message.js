import { api } from 'sdk';
import { card } from '../lib/card.js';
import { parseDate, today } from '../lib/dates.js';

const HELP = 'Send a date like <code>2026-12-23</code> or <code>1405-10-02</code>, or /today.\n'
  + 'Dates from 1900 to 2100 work.';

export default async function (message) {
  const chat_id = message.chat.id;
  const text = message.text ?? '';
  const command = /^\/(\w+)/.exec(text)?.[1];

  if (command === 'start' || command === 'today') {
    await api.sendMessage({ chat_id, ...card(today()) });
    return;
  }

  const day = parseDate(text);
  if (day !== null) {
    await api.sendMessage({ chat_id, ...card(day) });
  } else if (message.chat.type === 'private') {
    await api.sendMessage({ chat_id, text: HELP, parse_mode: 'HTML' });
  }
}
