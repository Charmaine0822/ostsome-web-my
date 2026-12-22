// Satechi setup guide (/guides/satechi-setup).
// Every product is matched by its Shopify handle, so price, photo and stock
// stay live. Facts below come from the product listings on the store.
// To add a new Satechi product: add it to SATECHI_ITEMS, then mention its key
// in a device (DEVICES), a chapter (CHAPTERS) or a kit (KITS).

export type DeviceKey = 'macmini' | 'macbook' | 'iphone' | 'ipad' | 'travel';

export type GuideItem = {
  key: string;
  handle: string;
  short: string;   // short name shown in the guide
  why: string;     // one line: what it does for you
};

export const SATECHI_ITEMS: GuideItem[] = [
  { key: 'minihub', handle: 'satechi-mac-mini-m4-stand-hub-with-ssd-enclosure', short: 'Mac mini Stand & Hub with SSD Enclosure', why: 'Sits under your Mac mini and adds front-facing USB-A, an SD card slot and a built-in slot for an M.2 NVMe SSD.' },
  { key: 'hub4', handle: 'satechi-4-in-1-usb-c-slim-multiport-adapter-4k', short: '4-in-1 USB-C Slim Adapter', why: 'The simple one: a 4K/60Hz HDMI screen, USB-A, and up to 100W charging through.' },
  { key: 'hub6', handle: 'satechi-6-in-1-usb-c-slim-multiport-adapter', short: '6-in-1 USB-C Slim Adapter', why: 'Everything in the 4-in-1, plus SD and microSD card readers for photos and videos.' },
  { key: 'hub7', handle: 'satechi-onthego-7-in-1-multiport-adapter', short: 'OntheGo 7-in-1 Adapter', why: 'Adds a 1Gb network port for steady wired internet, with a coiled cable that tucks away.' },
  { key: 'ssd', handle: 'satechi-mini-nvme-ssd-enclosure', short: 'Mini NVMe SSD Enclosure', why: 'Turns a small 2230 NVMe SSD into a pocket drive with up to 10Gbps transfers.' },
  { key: 'keyboard', handle: 'slim-ex1-wireless-keyboard', short: 'Slim EX1 Wireless Keyboard', why: 'Pairs with up to 3 devices by Bluetooth plus a USB-C receiver, and switches keys for Mac or Windows.' },
  { key: 'mouse', handle: 'satechi-slim-ex-wireless-mouse', short: 'Slim EX Wireless Mouse', why: 'Bluetooth or USB-C receiver, quiet clicks, and an aluminium body that matches the keyboard.' },
  { key: 'mat', handle: 'satechi-vegan-leather-premium-desk-mat', short: 'Vegan-Leather Desk Mat', why: 'One surface for keyboard, mouse and coffee. Water resistant and easy to wipe clean.' },
  { key: 'walletstand', handle: 'satechi-vegan-leather-magnetic-wallet-stand', short: 'Magnetic Wallet Stand', why: 'Snaps onto a MagSafe iPhone, holds up to 4 cards and folds into a stand, upright or sideways.' },
  { key: 'otgkeyboard', handle: 'satechi-onthego-keyboard-us-english', short: 'OnTheGo Keyboard', why: 'A slim Bluetooth keyboard whose cover becomes a stand for your phone or tablet.' },
  { key: 'cable', handle: 'satechi-usb-c-to-usb-c-2m-cable-sg', short: 'USB-C to USB-C Cable (2 m)', why: 'A long USB-C cable for phone, tablet or laptop, so you are not stuck next to the socket.' },
  { key: 'lanyard', handle: 'satechi-onthego-crossbody-lanyard-cable', short: 'OntheGo Crossbody Lanyard Cable', why: 'Carry your phone hands-free, and the strap doubles as a USB-C charging cable.' },
  { key: 'card', handle: 'satechi-findall-wallet-card', short: 'FindAll Wallet Card', why: 'Slips into your wallet and shows up in Apple Find My if the wallet goes missing.' },
  { key: 'keychain', handle: 'satechi-vegan-leather-findall-keychain', short: 'FindAll Keychain', why: 'Find My for your keys, in vegan leather.' },
  { key: 'passport', handle: 'satechi-vegan-leather-findall-passport-cover', short: 'FindAll Passport Cover', why: 'Holds your passport and up to 4 cards, blocks RFID, and is trackable in Find My.' },
];

export const itemByKey = (k: string) => SATECHI_ITEMS.find(i => i.key === k)!;

// "What do you use?" kit builder
export const DEVICES: { key: DeviceKey; label: string; items: string[] }[] = [
  { key: 'macmini', label: 'Mac mini', items: ['minihub', 'keyboard', 'mouse', 'mat'] },
  { key: 'macbook', label: 'MacBook', items: ['hub7', 'mouse', 'cable'] },
  { key: 'iphone', label: 'iPhone', items: ['walletstand', 'lanyard'] },
  { key: 'ipad', label: 'iPad', items: ['otgkeyboard', 'cable'] },
  { key: 'travel', label: 'I travel a lot', items: ['passport', 'ssd', 'keychain'] },
];

// Article chapters. photo = a file name from that product's own Shopify gallery
// (falls back to the main product photo if the file is not found).
export const CHAPTERS: {
  id: string; eyebrow: string; title: string; body: string[];
  photo: { handle?: string; file?: string; local?: string; alt: string };
  items: string[]; tip?: string;
}[] = [
  {
    id: 'mac',
    eyebrow: '01 · Your Mac',
    title: 'Start with the computer, everything else plugs into it',
    body: [
      'Modern Macs are beautiful but light on ports. The fix is one good hub, and which one depends on the Mac you have.',
      'On a Mac mini, the Stand & Hub sits right under it, so it looks like part of the computer. You get USB-A and an SD card slot at the front, where your hands actually are, and a hidden slot for an M.2 NVMe SSD to add storage without another box on the desk.',
    ],
    photo: { handle: 'satechi-mac-mini-m4-stand-hub-with-ssd-enclosure', file: '/165.png', alt: 'Satechi Mac mini Stand & Hub ports' },
    items: ['minihub'],
  },
  {
    id: 'adapters',
    eyebrow: '02 · On a MacBook',
    title: 'Pick the adapter by what you plug in, not by the number of ports',
    body: [
      'If you only need a screen and the odd USB stick, the 4-in-1 is all you need. Shoot photos or video? The 6-in-1 adds SD and microSD readers. Work in offices or meeting rooms? The OntheGo 7-in-1 adds a network port and a coiled cable, so it packs away neatly.',
    ],
    photo: { handle: 'satechi-onthego-7-in-1-multiport-adapter', file: '/176.png', alt: 'Satechi OntheGo 7-in-1 adapter on a desk' },
    items: ['hub4', 'hub6', 'hub7'],
  },
  {
    id: 'desk',
    eyebrow: '03 · The desk',
    title: 'One keyboard, one mouse, every device',
    body: [
      'The Slim EX1 keyboard remembers up to three Bluetooth devices plus its USB-C receiver. Type on your Mac, tap a key, and you are typing on your iPad or phone. The Slim EX mouse works the same way, and both charge by USB-C.',
      'Finish with the vegan-leather desk mat: it pulls the look together and protects the table from scratches and spills.',
    ],
    photo: { handle: 'slim-ex1-wireless-keyboard', file: '/126.png', alt: 'Satechi Slim EX1 keyboard on a wooden desk' },
    items: ['keyboard', 'mouse', 'mat'],
    tip: 'Pairs well: Mac mini Stand & Hub + Slim EX1 + Slim EX mouse = a full desk with one brand, one look.',
  },
  {
    id: 'phone',
    eyebrow: '04 · iPhone & iPad',
    title: 'Turn your phone into a small workstation',
    body: [
      'The Magnetic Wallet Stand clicks onto a MagSafe iPhone and carries your cards. Flip it open and your phone stands up, upright for video calls or sideways for a show.',
      'Add the OnTheGo Keyboard and you can answer emails from a café table without opening a laptop. Its cover becomes a stand for your phone or iPad.',
    ],
    photo: { handle: 'satechi-vegan-leather-magnetic-wallet-stand', alt: 'Satechi Magnetic Wallet Stand' },
    items: ['walletstand', 'otgkeyboard', 'cable'],
    tip: 'Pairs well: Wallet Stand + OnTheGo Keyboard = type on your iPhone like a mini laptop.',
  },
  {
    id: 'carry',
    eyebrow: '05 · Out the door',
    title: 'Carry less, lose nothing',
    body: [
      'The OntheGo Crossbody Lanyard keeps your phone on you, and the strap itself is a USB-C cable, so a power bank in your bag is all you need to top up.',
      'The FindAll range (wallet card, keychain and passport cover) works with Apple Find My. If your wallet, keys or passport go missing, they show up on your iPhone. For files, the Mini NVMe SSD Enclosure turns a tiny SSD into a fast pocket drive.',
    ],
    photo: { handle: 'satechi-onthego-crossbody-lanyard-cable', file: '/266.png', alt: 'Satechi Crossbody Lanyard Cable at a café' },
    items: ['lanyard', 'card', 'keychain', 'passport', 'ssd'],
  },
];

// Which-adapter table (facts from the product listings)
export const ADAPTER_TABLE: { label: string; values: [string, string, string] }[] = [
  { label: 'HDMI screen', values: ['4K/60Hz', '4K/60Hz', '4K/60Hz'] },
  { label: 'USB-A', values: ['✓', '✓', '2 ports'] },
  { label: 'SD + microSD', values: ['–', '✓', '✓'] },
  { label: 'Ethernet (1Gb)', values: ['–', '–', '✓'] },
  { label: 'Charging through', values: ['Up to 100W', 'Up to 100W', 'Up to 80W'] },
  { label: 'Best for', values: ['Just a screen + USB', 'Photos & video', 'Offices & meeting rooms'] },
];

export const KITS: { title: string; who: string; items: string[] }[] = [
  { title: 'The Mac mini desk', who: 'A clean home-office desk where everything matches.', items: ['minihub', 'keyboard', 'mouse', 'mat'] },
  { title: 'The MacBook hot-desk', who: 'Plug in one cable at any desk or meeting room.', items: ['hub7', 'mouse', 'cable'] },
  { title: 'The light traveller', who: 'Phone, cards, passport and files, all covered.', items: ['lanyard', 'walletstand', 'passport', 'ssd'] },
];
