# auroie.in v2: NFC-card portfolio

Stack: Vite + React + TypeScript, GSAP (ScrollTrigger), Lenis, Framer Motion.

    npm install
    npm run dev       # phone testing on your LAN
    npm run build     # outputs dist/

Edit content in `src/data.ts`. Photos live in `public/img`, certificates in `public/certificates`,
the contact card in `public/aravintth.vcf`.

## NFC
Write `https://auroie.in` as a URL/NDEF record to the tag (NFC Tools app is fine).
Tap -> intro -> hero -> "Save" button downloads your vCard.
