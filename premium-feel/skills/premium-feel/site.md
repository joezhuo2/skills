# Sites that explain a lot

For a company, a software product or a service with 4 or more features to explain. Also for a landing page of such a product. A static page is made of sections that share one world. A 3d or scroll page is one stage with one story, and each section below is a scene of it: the story runs through the features, it does not replace them.

Studied: Stripe, Vercel, Mercury and Apple product pages. Take the methods, not the look. A copy of any of them is recognized at once.

## One signature, used everywhere

Pick one thing made for this brand and let it do all the decorating. It has a body, as in [scene.md](scene.md), fills the hero or stands in it as its largest thing, and returns large wherever it has something to do, something else each time: it opens into the product, comes apart into the features, closes into the order or the download.

**Screenshots are what it delivers, never the signature.** A page of sharp captures, large headlines and a clever edge between them is a tidy page nobody remembers. These are ways to look, not replacements for the body:

- **A living form** that crosses the hero, runs off an edge and passes behind the headline. Its colors come back later as the ground behind product pictures (Stripe).
- **One way of drawing:** every illustration, down to a two-bar chart or a switch, made with the same light, blur and two or three tones (Mercury).
- **One mark and no color**, with type and spacing doing the rest and a single accent used once (Vercel).
- **Light on the object:** darkness, one beam, then edges, then a part so close that it fills the screen (Apple).

If an illustration would fit a site about anything, redraw it. The product's own real content may resemble a competitor's.

## Sections

- As many sections as there are strong things to show ("How long the page is" below), each making **one** point with **one** picture: full width, content left, content right, a row running off the edge, one huge close-up. The same composition never comes twice in a row.
- **Each section shows one thing the product does, while it does it,** and the effect of the section makes that easier to understand: it leads the eye, compares, enlarges, turns before into after. Cover the effect: if the feature is as clear without it, the effect is on the wrong thing.
- **Names in rows are not a section:** nobody reads them and they impress nobody, also as large type, bars or cards, with or without a line of description. If the amount is the point, see "Calm" in details.md.
- The hero and how the page opens follow [opening.md](opening.md).
- The hero holds a headline, one button with one quiet link, and one picture. A sentence is added only if the headline and picture together do not say what the product is, 12 words at most. Measurements, stamps, switches, legends and footnotes are never in it.
- The sections share one world ("One world to the end" in [scene.md](scene.md)). Inside it the ground may change with the subject (night, paper, ice, brand dark), and the nav bar changes with it. Edges between grounds are clean cuts at section borders.
- One grid under all of it. Very faint vertical lines at the page margins can show it. Sections may start on different columns of that grid.
- **No screen with only text.** A headline on an empty ground is a gap in the page, and two in a row make people leave. A calm section is calm because its picture is quiet and large. A sentence without a picture joins the section it belongs to, or it goes. Type may be the picture itself when it fills the window and does what it says.

## How long the page is

The features decide it, not a number of sections and not the moment the story feels complete. A page that proves one claim beautifully and leaves people unsure what else the product does is unfinished. A page that stretches three features over ten screens is too.

1. **List every main feature,** or whatever speaks for the product: a taste, a material, a service. The maker's own list is the start: README, site menu, store page, the app.
2. **Ask two things about each:** would it help someone choose this product, and can it be shown while it happens? Two times yes is a scene of its own. Useful but small, or alike, goes together into **one shared scene** people can explore, made from this page, in which every part is a feature and opens to show it. The rest is behind the link to the full list. What people already expect of every product of its kind needs no scene, unless this one does it better.
3. **What is new or rare in its field gets a scene** even if it is hard to picture. A missing screenshot is not a reason to leave out a main feature: take it ([pictures.md](pictures.md)), or draw what the feature does with the parts of this page: two pointers in one file, a folder that lives on another machine. A drawing shows the idea and never imitates a screenshot that does not exist.
4. **The main promise holds it together.** It opens the page and closes it, and the scenes between read as its proof ("light, and still everything is there"). In a story each feature is a step of what happens, not a stop beside it.
5. **Every scene has one idea and its own effect.** More features never mean more on one screen.
6. **Pace keeps a long page awake:** strongest first, a big scene after two quick ones, no two alike in a row, dark and light, loud and quiet. A small feature takes 60 to 100vh of scroll, only the two or three big moments take longer. The nav leads to every group of scenes, and a jump lands on a finished picture.
7. **Longer is never slower.** Scenes out of sight are not drawn, their pictures load just before they come, and speed.js passes over the whole length.

At the end remove each scene once in your mind. If nothing is lost, it goes.

## Words

"Few words on a page" in [details.md](details.md) comes first.

- **Two-tone headline:** the claim in full ink, the explanation continuing in the same size and line at 55 to 60% ink. It replaces a headline plus a grey paragraph. Two per page at most; on every section it becomes a tic and half the page's big type is grey.
- **Key words in a muted paragraph** are lifted to full ink, two at most, so it can be read in 2 seconds.
- One display weight for the whole page (two if the draw says two weights: 400 or more for the lighter one), chosen as in the Type part of details.md.
- True facts as big numbers with a small label over or under, on hairlines, without boxes.

## Motion

A site without a stage still moves. Sections that sit still and fade up are the reason a page feels basic. Read [motion.md](motion.md) and plan these before writing code:

- **Pinned moments**, as many as the Motion dial says, each step with one line of 8 words at most or none ("Few words on a page" in details.md): the section stays while the scroll drives a sequence of 3 to 5 beats over 200 to 400% of the window height. The product picture is the actor: it is zoomed into, taken apart into layers, or rearranged from one view to the next.
- **One traveller** at Motion 3, or instead of a second moment: the product window, the logo shape or the living form leaves the hero and arrives as the picture of a later section, at a new size and crop. It never fades out and in again.
- **Section borders are clean** by default. One or two of them, at Motion 2 and 3, may be an event, where the picture of one section really becomes the next ("Scene transforms" in motion.md).
- The sections in between are quieter, not dead: "Between the moments" in motion.md. Only on a large site with many sections of the same kind may most of them stay still.

## Pictures

A page with one screenshot and a lot of text does not show a product.

- **Inventory first.** Open every image and recording there is and write down what each one proves. Take stills from a recording where it shows a view no screenshot shows (draw a paused `<video>` frame on a canvas, or use ffmpeg), if they are sharp enough at the size used.
- Every section has a picture, and no picture appears twice in the same crop. One full window shows the whole; the others are crops at 100% size or larger, where the text in them can be read.
- **What happens over time is shown as a recording.** If the product does something people would want to watch (a task from start to end, a machine at work, a dish being made), the page has real recordings of it, usually one long enough to follow and shorter ones where a single step is the point. Stills with effects do not replace them. Each starts by itself when it is seen, quiet, with a pause button, ends on its result, and plays again on a click. If none exists and none can be made, name it in the report.
- **Things listed as equals are shown as equals.** If some entries of a list, board or menu open a picture or recording and others only a sentence, people think the page is broken or the others matter less. Every entry gets the same kind of proof at the same size. One that is hard to capture is set up with sample data, or named in the report as missing.
- Different views beat more views of the same: a list, a detail, a menu open, the other theme, the other layout.
- **Sharp enough.** Compare the pixels of every picture and recording with the size it is shown at: 2x the CSS size at its largest moment for everything people read, never under 1.5x for anything else. A window across a 1440 px page needs a 2880 px capture, and a recording or a row of frames the same width when text in it is read. **Pictures drawn on a canvas, used in a 3D scene or stepped through by the scroll count too,** and they are where softness hides: no tool lists them. A sharp file is not enough there: the scene itself is drawn at 1 to 1.5 pixels per CSS pixel, and less when it is slow ("Text inside a scene" in details.md). Look at each one on a screen with 2 pixels per CSS pixel, at the closest point of its zoom, and compare it with real text beside it. If the app can be started, capture again at 200% scaling or in a larger window before building. If not, show the picture smaller or crop less, and never let a zoom rest on a soft picture.
- If the inventory is thin, get more as [pictures.md](pictures.md) says. If that is not possible, name the missing pictures in the report, with the exact view and size wanted, and do the same for every picture that is too soft for its place.
- All of them get the same frame, corner radius and shadow, and sit in the page's light.

## Showing the product

- Show working pieces of the interface at a size where they can be read, with one thing happening in them. If real screenshots or recordings exist, or the brief forbids mock-ups, crop into those; otherwise rebuild the piece in code. A full window appears large once, never as a thumbnail, unless its shrinking is the point.
- Crop hard and let the bottom fade into the ground. Parts nobody needs become plain bars.
- Let people try it: a demo that opens without an account is worth more than any section.
- Anything that moves by itself longer than 5 seconds has a pause button.

## Buying

- After the hero, a small bar keeps the product name and the one main button, always in the same place. It hides during a moment. **Nothing is on screen twice:** where a section or the ending has the main button, the one in the bar is gone, and the product name stands once, in the bar or in the footer.
- An email field and its button are one control.
- Price is said in the hero or right after it.

Then continue with steps 4 to 8 of SKILL.md. In step 7, question 2 counts per picture and not per screen.
