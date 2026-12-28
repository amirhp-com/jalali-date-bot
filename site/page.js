// The calendar on the home page. It uses the bot's own date code.
import { MIN_DAY, MAX_DAY, describe, parseDate, today } from '../tgcloud/lib/dates.js';

const JALALI = ['Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar', 'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand'];
const GREGORIAN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let day = today();

function face(prefix, date, months) {
  const [y, m, d] = date.split('-').map(Number);
  $(`${prefix}-month`).textContent = `${months[m - 1]} ${y}`;
  $(`${prefix}-day`).textContent = d;
  $(`copy-${prefix}`).textContent = date;
}

function render() {
  const { gregorian, jalali, both, weekday } = describe(day);
  face('j', jalali, JALALI);
  face('g', gregorian, GREGORIAN);
  $('copy-both').textContent = both;
  $('weekday').textContent = weekday;
  $('leaf').classList.toggle('holiday', weekday === 'Friday');
}

function show(next) {
  const target = Math.min(Math.max(next, MIN_DAY), MAX_DAY);
  if (target === day) return;
  const forward = target > day;
  const leaf = $('leaf');
  if (!calm.matches) {
    // Forward tears the old leaf off; back lays the earlier one on top again.
    const old = leaf.cloneNode(true);
    old.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    old.removeAttribute('id');
    old.setAttribute('aria-hidden', 'true');
    old.inert = true;
    old.classList.add('torn');
    const off = { transform: 'translateY(70%) rotate(7deg)', opacity: 0 };
    const on = { transform: 'none', opacity: 1 };
    const timing = { duration: 320, easing: 'cubic-bezier(.4,0,.7,1)' };
    if (forward) {
      leaf.after(old);
      old.animate([on, off], timing).onfinish = () => old.remove();
    } else {
      leaf.animate([off, on], { ...timing, easing: 'cubic-bezier(.2,.7,.3,1)' });
    }
  }
  day = target;
  render();
}

async function copy(button) {
  const text = button.textContent;
  if (button.classList.contains('done')) return;
  try {
    await navigator.clipboard.writeText(text);
    $('note').textContent = `Copied ${text}`;
    button.classList.add('done');
    setTimeout(() => button.classList.remove('done'), 1200);
  } catch {
    $('note').textContent = 'The browser blocked copying. Select the date and copy it by hand.';
  }
}

for (const id of ['copy-j', 'copy-g', 'copy-both']) $(id).addEventListener('click', (e) => copy(e.currentTarget));
$('prev').addEventListener('click', () => show(day - 1));
$('next').addEventListener('click', () => show(day + 1));
$('today').addEventListener('click', () => show(today()));
$('jump').addEventListener('submit', (e) => {
  e.preventDefault();
  const found = parseDate($('date').value);
  $('note').textContent = found === null ? 'No such date. Try 2026-12-23 or 1405-10-02.' : '';
  if (found !== null) show(found);
});

render();
