// ─── HOMEPAGE CONTENT (easy-to-edit copy & pictures) ───────────────────────
// Everything on the new homepage that is NOT live Shopify data lives here, so
// you can swap text or pictures without touching the layout code.
//
// Pictures: put the file in /public/home-featured/ and write the path as
// "/home-featured/your-file.jpg". Leave image as '' to show a soft
// placeholder tile instead.

import type { LucideIcon } from 'lucide-react';
import { FlaskConical, Camera, Vote } from 'lucide-react';

export const WHATSAPP_NUMBER = '60108870937';
export const waLink = (text: string) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

// "Your Voice. Your Picks. Your OSTSOME." — three ways to take part
export const COMMUNITY_CARDS: { eyebrow: string; title: string; body: string; icon: LucideIcon; whatsappText: string }[] = [
  {
    eyebrow: 'FOST Test Club',
    title: 'Try it before it launches',
    body: 'Each month a few friends get new gear to test at home. All we ask for is your honest take.',
    icon: FlaskConical,
    whatsappText: "Hi, I'd like to join the FOST Test Club.",
  },
  {
    eyebrow: 'Your Setup',
    title: 'Show us your desk or bag',
    body: 'Share a photo of how you use your gear. Our favourite each month goes on this page, with bonus points as a thank-you.',
    icon: Camera,
    whatsappText: "Hi, I'd like to share a photo of my setup with OSTSOME.",
  },
  {
    eyebrow: 'You Choose Next',
    title: 'Vote on what we bring in',
    body: "Tell us which launches you're waiting for. The most-wanted ones go to the top of our list.",
    icon: Vote,
    whatsappText: "Hi, here's a product I'd love OSTSOME to bring in: ",
  },
];

// Community setup photos (4 tiles). Add real customer photos here when you have them.
export const COMMUNITY_PHOTOS: { image: string; caption: string }[] = [
  { image: '', caption: '' },
  { image: '', caption: '' },
  { image: '', caption: '' },
  { image: '', caption: '' },
];

// "Curious About What's Possible?" — guides. Set `url` when an article is
// published; until then each card opens the matching category page.
export const GUIDES: { tag: string; minutes: number; title: string; category: string; url?: string; image: 'audio' | 'desk' | 'wellness' }[] = [
  { tag: 'Audio', minutes: 5, title: 'Which headphones are actually right for you?', category: 'Mobile Audio', image: 'audio' },
  { tag: 'Desk', minutes: 4, title: 'Does your Mac mini really need a hub?', category: 'Desk Setup', image: 'desk' },
  { tag: 'Wellness', minutes: 6, title: 'Red light therapy, explained without the hype', category: 'Health and Beauty', image: 'wellness' },
];

// "Good Finds. Better Choices. No Guesswork."
export const WHY_OSTSOME = [
  { title: 'First to know', body: 'New launches reach you before mainstream retail.' },
  { title: 'Honest picks', body: "We only recommend what we'd use ourselves." },
  { title: 'Real people, nearby', body: 'Malaysian warranty and a team in PJ you can talk to.' },
  { title: 'Looked after, longer', body: 'Extra warranty for friends, because good gear should last.' },
];

export const ALSO_AT_OSTSOME = ['Turtle Beach', 'SwitchBot', 'Kandao', 'Arzopa', 'Cleer', 'Buttons'];

// ─── FRIDAY PICKS (FOST Hour, every Friday 12–1pm) ─────────────────────────
// Put up to 3 product handles here (the part after /products/ in the URL).
// Leave the list empty and the homepage shows "Revealed Friday" teaser cards.
// Flash prices themselves still come from src/app/data/flashSale.ts.
export const FRIDAY_PICK_HANDLES: string[] = [
  // 'skullcandy-dime-evo-true-wireless-earbuds',
];
