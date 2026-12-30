---
name: "linkedin-post-writer"
description: "Use when drafting, rewriting or reviewing a LinkedIn post or its hook for Joe: finds an interesting idea first, writes 3 one-line hooks, follows the hook with a strong second line, keeps each section pulling into the next, gives readers something to save or share, applies his voice, then reminds him to read it aloud."
---

# LinkedIn post writer

Use this for every LinkedIn post Joe asks for, whether a fresh draft, a rewrite or a review of his own text. Never use em dashes anywhere in the post or the reply.

## Rules

1. **Hook.** The hook is one line, and it is the only thing meant to show before the "...". Its one job is to earn that click. Say what happened or what was found, and hold back the how or the why. Follow the Hooks section below, since this is the part Joe has been least happy with.
2. **Every sentence earns the next.** One idea per sentence. Open each paragraph with its point. Delete any line a reader could skip without missing anything.
3. **Four line rule.** No block may run past four lines on a phone screen; estimate how it wraps on a narrow screen and split when in doubt. Parallel points belong in a list. No bold or italics. Do not put every sentence on its own line either.
4. **Dwell anchor.** The longer someone stays on the post, the more LinkedIn tends to push it, so make it value dense and give the reader something to study. A pretty graphic with three words gets scrolled past.
5. **Payoff contract.** The hook is a promise and the body has to keep it. If the hook says nine, deliver nine things a reader can use today. Clickbait wins one click; a kept promise is why people open the next post.
6. **Read aloud test.** Rewrite any line Joe would trip over when reading aloud, or would never say to a client on a call. Those are usually the lines that sound like AI.

## Hooks

**Format: a one line hook, a blank line, then the second line.** Joe settled on this on Dec 30, 2026.

- **The hook stops the scroll.** One line, about 2 to 10 words. It looks wrong or hurts a little at a glance, needs no background, and works with nothing after it.
- **The second line pays for the click.** It is the first thing they read after the "...", so it has to be as strong as the hook. See The second line below.

LinkedIn cuts by lines, and blank lines seem to count. Phones show about two or three, so on some screens the second line peeks out. The hook must never need it, and it must never give the answer away.

His ratings:

- Stood out: "Why does your project need to exist?", then "An interviewer basically asked me that about the thing I'd spent months on, and I froze:" Keep the quotation marks in the post itself, since they show that someone said it to him.
- Stood out: "12 x 12 = 4.", then "That was my AI's answer. Then I checked the library I'd copied the code from, and it said 4 too:" An earlier second line explained the bug and read strangely.
- He rewrote "I halved my LLM engine's memory cache and it got 35% slower." as something like "I intentionally made my inference engine 35% slower". His version drops the technical part and makes it an odd choice he made, so the reader asks why anyone would do that. Look for the choice in the story, and only say "intentionally" or "on purpose" when it is true.
- Decent, but not catchy enough: "My GPU was reading the same data 8 times." and "I tested my rules for saving Claude usage one at a time. One of them saved nothing." Both report a finding. Neither puts Joe or the reader in it.
- Failed: "Halo is a text editor." It only looks odd to someone who already knows the game and the project.

**Pick the idea before the wording.** A good structure on an ordinary idea still falls flat. Every hook has to pass all five:

1. **Interesting on its own.** A stranger thinks "wait, what?" before anything is explained. Odd true events, admissions, failures and experiments pass. "I built X and it got faster" never does.
2. **Why should I care?** It touches something the reader has or fears: money, a job, a limit they hit, code they cannot explain, a tool they rely on.
3. **Ok, and?** Write the answer the post gives in one line before using the hook. If there is none, drop it.
4. **His story, not a pitch.** First person, something that happened to him. No advice or orders ("check your", "if you're", "you can copy this"), since those feel like selling.
5. **Impact twice.** It hits when scanned at scrolling speed, and again when read properly. If a reader could scroll by without missing anything, start over.

The project is the answer in the story, not the subject. Speed, memory and benchmark facts about his own software get "so what" on their own, unless the result went the wrong way. A loss, a backfire or a number that should not be possible is a story.

Where ideas come from: bugs, failures and coincidences in what he has already told you, an everyday observation that turns into his story by the second line, or an experiment he could run and then post about. Never write a result before it happens. He does not need the repos checked when he only wants hooks, but mark every guessed detail or feeling as a guess.

**A model for the shape.** It is longer than one line, so borrow what it does and not its length. Joe wrote it himself for the Nova Eco post (Dec 21, 2026), after rejecting Claude's hook as a vague, generic statement that gave no reason to keep reading:

> I hit the Claude Max 5h limit in just 45 minutes. Now I rarely come close. Here's what changed:

Why it works:

1. **It opens on a problem the reader knows, with exact numbers.** 5h against 45 minutes is absurd on its own, and it names the real product.
2. **It jumps to the opposite result.** "Now I rarely come close" proves there is a payoff and makes the gap between the two lines the mystery.
3. **It holds back only the how.** "Here's what changed:" points straight at the missing piece and promises an answer.
4. **It is short and plain.** Three quick sentences, under 100 characters, in first person. It never names Nova, Eco mode or any feature.

Its shape is: painful specific moment, then the turnaround, then a short line that points at the missing how. In the current format the painful moment is the hook, and the turnaround is the second line. Use it for one of the 3 options when the story has a true before and after. Reuse the shape, not the wording, and do not end posts on "Here's what changed:" again and again.

**What every hook needs**

1. **A concrete detail.** A number, a named tool or an exact moment. Holding back every specific is what makes a hook vague.
2. **Tension.** An absurd cost, advice that failed or a result that flipped.
3. **An open question.** The reader has to be left asking "how?", "why?" or "what happened next?". If the hook answers itself, it is a statement.

**Cut off right before the strangest fact.** Find the oddest true fact in the story, lead up to it, and break the sentence just before it. The first words after the cut deliver it. Do not give away the fix or the twist in the hook. Joe picked the second of these over the first:

- Weaker: "My code editor took 3.8s to open. I renamed one file and it dropped to under 0.5s. Here's why:" The fix is already told, and the best fact (NVIDIA thought it was a video game) is buried.
- Stronger: "My code editor opened 8x faster after I changed one word. NVIDIA had mistaken it for..." and then, after the cut, "A video game."

Joe finds this cut-off hit or miss, so use it in at most one of the 3 options, and only when the idea already passes the five checks.

**Other shapes from his published posts** (cut each to one line)

- Absurd cost, then what he did about it: "VS Code used 1.4 GB of memory to open a folder with three files in it, so I built my own code editor."
- Popular advice, then it failed: "Kernel fusion is the GPU optimization everyone recommends. In my LLM inference engine, it barely changed anything. Here's what..."

**Never open with**

- An announcement: "I built", "I added", "Excited to share", "Introducing". "I built" works only as the answer to a problem named first.
- A general truth on its own. An everyday observation is fine only when the next sentence turns it into his story.
- A question aimed at the reader. A question someone asked Joe, in quotes, is fine.
- A project name, feature name or term the reader has to know first.

**How to write it**

1. List the most surprising true facts in the story, plus the before and the after. If something is missing, ask Joe what annoyed, shocked or stumped him.
2. Write at least 8 hooks across different shapes, and keep the best 3. The 3 must use different shapes, not reworded versions of one.
3. Test each one: read the hook alone at scrolling speed, run the five checks, then name the question a stranger would ask. If any part fails, change the idea before the wording.
4. Keep the hook under about 45 characters so it fits on one phone line.
5. Keep it true. No inflated numbers, and the body must answer the open question.

## The second line

Most weak drafts fail here. The hook lands, then the next line stops to define a word, and the reader leaves.

A strong second line does all four:

1. **Follows from the hook.** It continues the same moment. No "their" or "it" for something the hook never named. Recheck this every time the hook changes.
2. **Raises the stakes.** It makes things worse, stranger or more personal: how long he had spent, who was watching, what else was wrong too.
3. **Sounds like Joe telling a friend.** One or two short sentences, about 60 to 130 characters.
4. **Leaves the question open.** It never gives the technical cause or the fix. A colon at the end works when the next block delivers.

| Hook | Weak second line | Strong second line |
| --- | --- | --- |
| "Why does your project need to exist?" | An interviewer basically asked me that. I fumbled it. | An interviewer basically asked me that about the thing I'd spent months on, and I froze: |
| 12 x 12 = 4. | My inference engine said it. So did the code I'd copied: | That was my AI's answer. Then I checked the library I'd copied the code from, and it said 4 too: |
| My GPU was reading the same data 8 times. | Attention is split into heads. | I'd written the code that told it to, and it passed every test: |

The first weak one tells the ending and drops the stake. The second is flat. The third starts a lecture.

**After the second line**, keep the momentum with short blocks. The next block is what he did or what he found ("So I opened ... to see where all the usage went:"), then a concrete list ("rereading files, weighing options they never took, rerunning checks, writing recaps nobody asked for"). Explain a term only once the reader wants to know, in half a sentence, inside the story.

## Flow

Joe wants every section to keep the reader hooked, not only the first line. Each section answers the question the last one raised, then raises the next.

1. **Map it first.** Before drafting, write the question each section leaves open and check that the next section answers it. A section that leaves no question goes last or gets cut.
2. **Join sections with "but" or "so".** If the only link between two sections is "and then", the order is wrong or one of them is filler.
3. **Spread out the good facts.** Keep a second surprise for the middle of the post, where readers drop off. Do not spend everything in the first two blocks.
4. **Raise questions with facts.** An unexpected result pulls the reader on ("You'd think a stronger GPU would make it faster, but it did the opposite"). Empty teasers do not: no "But here's the thing", "It gets better" or "Let that sink in".
5. **Turn from story to reader.** Before a list of tips, say in one line why the same thing could be happening to them.
6. **Vary the blocks.** Mix one-line blocks, two or three line blocks and at most one or two lists.
7. **End inside the story.** The last line is the next step, the last result or the last useful tip, and it follows from the block before it. Never close with a question to the audience ("What's an optimization that...?", "Thoughts?", "Agree?"). Joe cut one because it did not connect to the post and felt like AI. No summary and no moral either.
8. **Carry one thread.** Each block picks up a word, number or question from the block before it. If two blocks could swap places without anyone noticing, one of them is filler.
9. **No definitions in a row.** After one line of background, something has to happen.
10. **Limits belong in the story.** Give a caveat where it changes what the reader believes, in one line. Test conditions that change nothing go in the first comment.

Two tests:

- Read only the last sentence of each block, in order. Each should make you want the next block. Rewrite any that feels like a place to stop.
- Read only the first sentence of each block, in order. They should tell the story on their own.

## Worth saving and sharing

Likes and comments keep a post near his own network. Saves and shares take it to strangers. Every post needs a reason for at least one of these:

- **Save:** something to come back to, such as 3 to 5 checks, a ranked list with numbers, or one line to copy. It has to work for someone who will never use his project.
- **Share or repost:** something that makes a reader think of one person. A mistake their team could be making, or a result that settles an argument they keep having.

How to build it in:

1. Before drafting, finish both sentences: "Someone saves this because ..." and "Someone sends this to ... because ...". If neither has an honest ending, change the angle.
2. Take the lessons from the story. Each point names what to check or do, and carries a detail from what happened.
3. Put it in the second half, so the story earns it.
4. Write one sentence worth quoting on its own, built on a fact. A slogan does not count.
5. Never ask for it. No "save this", "repost if" or "tag someone".


## Voice

The rules above shape the post. These make it sound like Joe.

- **Casing.** Normal sentence case. The all lowercase style is for X only.
- **Numbers and units.** Short forms such as "5h" are fine.
- **No slogan contrasts.** Avoid "it's not X, it's Y", "the question is not whether, but how" and neat closing one-liners. Joe cuts these from drafts and writes the plain version, such as "we might as well learn to use it well".
- **Short at the top, connected in the body.** The hook and second line can be quick sentences. In the body, join cause and effect with "since", "so" and "rather than".
- **Plain words first.** Describe the thing before naming it: "splitting a model across GPUs" beats "tensor parallelism". One everyday comparison can carry a hard idea.
- **Specific and a little dry.** Concrete details such as "recaps nobody asked for" beat general words such as "inefficiency".
- **One headline number.** Pick the result that matters and cut the stats that compete with it. Give its conditions, and never mix numbers from different benchmark sessions.
- **Include the miss.** Say what was slower or broke first, then what fixed it.
- **Honest credit.** When the post is about using AI, name the AI openly. Never claim work the author did not do.
- **No hashtags or emojis** unless he asks.

## Workflow

1. If the topic, the concrete result, the numbers or the audience are missing or ambiguous, ask before drafting.
2. Write the 3 hooks first, each with its own second line, then draft the post around the strongest pair.
3. Check the draft against each rule, hook test, second line point, flow point, the save and share reasons and each voice point above, in order, and fix every miss. For rule 5, count what the hook promises against what the body delivers.
4. Give Joe the post as plain text, ready to paste, with your top hook in place. Under it, list the other 2 hooks with their second lines and say in one line why you picked the top one. Make sure the body pays off whichever hook he picks, or say what would need to change.
   If he edits the hook or second line, compare his version with yours, name what he changed, and offer to add it to his ratings.
5. End every reply that contains a draft with this reminder: "Before posting: read it out loud and fix anything you trip over or wouldn't say to a client, then preview it on your phone to check no block runs past four lines."