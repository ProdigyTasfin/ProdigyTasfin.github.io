---
name: nextflow-posters
description: Make or update NextFlow Apps data posters for the homepage gallery. Use when asked for a poster, postcard, milestone image, country stats image or a more creative way to show a NextFlow number.
---

# NextFlow posters

One poster, one idea. If a poster needs a table, it is two posters or a page section.

## Start with the sentence

1. Write the one thing the number says, in plain words: "One in 143 came in."
2. Find an everyday object that already works that way. A share is a slice of pie. A rare event is one lit window. A count is stitches in cloth.
3. Let the object carry the data. Count the marks: 618 appearances means 618 flowers, and the script asserts it.
4. Use something local when the number belongs to a place, such as jamdani and the doel for Bangladesh.

Reject an idea if the picture would look the same with a different number.

## Facts

- Search Console figures are appearances on Google Search. Never call them visitors.
- Clicks come from Search Console. Visitor counts and goals come from Cloudflare, which can include automated traffic.
- Say which period a figure covers. Label a goal as a goal.
- Put full country lists in the homepage tables and the country search, not on a poster.

## One dataset

Use these figures on the page, posters and videos. Do not publish projections as results.

- 102K (101,865) times on Google Search in 213 countries and regions. Put this first. It counts appearances, so do not write "visitors".
- 31,962 website visitors in 2026 (Cloudflare unique visitors, 26 July to 31 December)
- 14,200 website page views in one month from 67 countries and regions. Cloudflare calls this "Pageviews by country".
- Write the period as "July to December 2026", never "12 months".
- 950+ app downloads
- 2027 goal: 250,000 website visitors, counted from 1 January 2027

On public pages, give a short source line and no method notes.

## Look

- 1080 x 1350. One strong ground colour for each poster, and no two neighbours alike.
- Young Serif for the headline, Bricolage Grotesque for the note, Baloo Da 2 for Bangla.
- At most one headline, one short note and the NextFlow Apps name.
- Flat shapes with light paper grain. No gradients for decoration, no stock icons, no flags as filler.
- Draw original work. Do not copy an artist, a brand or a known character.

## Make them

```sh
pip install playwright pillow numpy
python3 .claude/skills/nextflow-posters/scripts/posters.py assets/media/one-idea-2027
```

Country figures are read from `assets/js/home-2026.js`. Other figures are at the top of the script with their source. Add a poster as a function and list it in `ALL`. Look at every poster at full size and at 300 pixels wide before publishing. Then update the gallery, the featured tabs, the alt text and `sitemap.xml`.

The process borrows from Anthropic's `canvas-design` skill (github.com/anthropics/skills) and from Giorgia Lupi's writing on data humanism. Fonts are under the SIL Open Font License; the licences are in `fonts/`.
