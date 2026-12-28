import { api } from 'sdk';
import { card, dayFromButton } from '../lib/card.js';
import { today } from '../lib/dates.js';

export default async function (query) {
  const day = dayFromButton(query.data, today());
  if (day !== null && query.message) {
    try {
      await api.editMessageText({
        chat_id: query.message.chat.id,
        message_id: query.message.message_id,
        ...card(day),
      });
    } catch (e) {
      // Pressing Today while today is already shown changes nothing.
      if (!/message is not modified/i.test(e.description ?? '')) throw e;
    }
  }
  await api.answerCallbackQuery({ callback_query_id: query.id });
}
