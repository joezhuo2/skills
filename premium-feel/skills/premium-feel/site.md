# Sites that explain a lot

For a company, a software product or a service with 4 or more features to explain. One stage from top to bottom would hide the content here, so the page is made of sections that share one world. For a single object or a single story, use the stage in SKILL.md instead.

Studied: Stripe, Vercel, Mercury and Apple product pages. Take the methods, not the look. A copy of any of them is recognized at once.

## One signature, used everywhere

Pick one thing made for this brand and let it do all the decorating. It has a body, as in [scene.md](scene.md), fills the hero or stands in it as its largest thing, and returns at 60% of the window height or more in at least two later sections, doing something else each time: it opens into the product, comes apart into the features, closes into the download.

**Screenshots are what it delivers, never the signature.** A page of sharp captures, large headlines and a clever edge between them is a tidy page nobody remembers. These are ways to look, not replacements for the body:

- **A living form** that crosses the hero, runs off an edge and passes behind the headline. Its colors come back later as the ground behind product pictures (Stripe).
- **One way of drawing:** every illustration, down to a two-bar chart or a switch, made with the same light, blur and two or three tones (Mercury).
- **One mark and no color**, with type and spacing doing the rest and a single accent used once (Vercel).
- **Light on the object:** darkness, one beam, then edges, then a part so close that it fills the screen (Apple).

If an illustration could be moved to a competitor's site unnoticed, redraw it.

## Sections

- 4 to 6 sections, each making **one** point with **one** picture: full width, content left, content right, a row running off the edge, one huge close-up. The same composition never comes twice in a row.
- Rank the features. The best 3 or 4 get a section. All others go together in one plain list near the end, names only or with 6 words each, 8 visible at most and the rest behind one control or a link to the docs. A page that explains everything sells nothing.
- The hero and how the page opens follow [opening.md](opening.md).
- The hero holds a headline, one button with one quiet link, and one picture. A sentence is added only if the headline and picture together do not say what the product is, 12 words at most. Measurements, stamps, switches, legends and footnotes are never in it.
- How something was measured is a link, "How this was measured", to the public page that has the method (the repository, the docs). No note and no fold on this page. If a claim compares with another product and there is no such page, one short line stays.
- The ground changes with the subject (night, paper, ice, brand dark), and the nav bar changes with it. Edges between grounds are clean cuts at section borders.
- One grid under all of it. Very faint vertical lines at the page margins can show it. Sections may start on different columns of that grid.
- At least one section is a rest: a headline and nothing else for most of a screen.

## Words

- **Two-tone headline:** the claim in full ink, the explanation continuing in the same size and line at 55 to 60% ink. It replaces a headline plus a grey paragraph. Two per page at most; on every section it becomes a tic and half the page's big type is grey.
- **Key words in a muted paragraph** are lifted to full ink, two at most, so it can be read in 2 seconds.
- **The big line stands alone.** A section is a headline and a picture. No caption, note or explanation under either, least of all in a pinned moment or a transition, where nobody can read it. Delete each small text and look again: it comes back only if people would now misunderstand the claim or not know how to use a control. Labels on controls, prices and legal text stay.
- A small text that does stay is one line, 10 words at most, and there is one per section at most.
- One display weight for the whole page (two if the draw says two weights: 400 or more for the lighter one), chosen as in the Type part of details.md.
- True facts as big numbers with a small label over or under, on hairlines, without boxes.

## Motion

A site without a stage still moves. Sections that sit still and fade up are the reason a page feels basic. Read [motion.md](motion.md) and plan these before writing code:

- **Pinned moments**, as many as the Motion dial says: the section stays while the scroll drives a sequence of 3 to 5 beats over 200 to 400% of the window height. The product picture is the actor: it is zoomed into, taken apart into layers, or rearranged from one view to the next.
- **One traveller** at Motion 3, or instead of a second moment: the product window, the logo shape or the living form leaves the hero and arrives as the picture of a later section, at a new size and crop. It never fades out and in again.
- **Section borders are events** at Motion 2 and 3, plain clean cuts at Motion 1: the next ground is uncovered by a shape from the signature, or the picture of one section becomes the ground of the next. No two alike.
- The sections in between stay still, so the moments count.

## Pictures

A page with one screenshot and a lot of text does not show a product.

- **Inventory first.** Open every image and recording there is and write down what each one proves. Take stills from a recording where it shows a view no screenshot shows (draw a paused `<video>` frame on a canvas, or use ffmpeg), if they are sharp enough at the size used.
- Every section has a picture, and no picture appears twice in the same crop. One full window shows the whole; the others are crops at 100% size or larger, where the text in them can be read.
- Different views beat more views of the same: a list, a detail, a menu open, the other theme, the other layout.
- **Sharp enough.** Compare the pixels of every picture and recording with the size it is shown at: 2x the CSS size for a crop people read, never under 1x. A window across a 1440 px page needs a 2880 px capture, a recording at least 1920 px wide. If the app can be started, capture again at 200% scaling or in a larger window before building. If not, show the picture smaller or crop less, and never let a zoom rest on a soft picture.
- If the inventory is thin and the app can be started with sample data, capture more. If not, name the missing pictures in the report, with the exact view and size wanted, and do the same for every picture that is too soft for its place.
- All of them get the same frame, corner radius and shadow, and sit in the page's light: a glow or tint from the scene falls on their edge.

## Showing the product

- Show working pieces of the interface at a size where they can be read, with one thing happening in them. If real screenshots or recordings exist, or the brief forbids mock-ups, crop into those; otherwise rebuild the piece in code. A full window appears large once, never as a thumbnail, unless its shrinking is the point.
- Crop hard and let the bottom fade into the ground. Parts nobody needs become plain bars.
- Let people try it: a demo that opens without an account is worth more than any section.
- Anything that moves by itself longer than 5 seconds has a pause button.

## Buying

- After the hero, a small bar keeps the product name and the one main button, always in the same place. It hides during a moment and at the footer.
- An email field and its button are one control.
- Price is said in the hero or right after it.
- **The last section is the signature, one line and the button.** Do not repeat what the page behind the button says: list of installers, file types, system versions, install steps, warnings. Open that page and check that it does say it. If something people must know before they install is missing there, report it to the user, and keep it here as one quiet link until it is fixed.

Then continue with steps 4 to 8 of SKILL.md. In step 7, question 2 counts per picture and not per screen.
