---
title: SarkarSathi
seoTitle: "SarkarSathi: grouping duplicate citizen complaints with AI"
tagline: AI co-pilot for municipal accountability in India.
summary: "An AI co-pilot that groups citizen complaints and tracks the promises an elected representative makes, built by a 5-person team and placed in the top 1,000 of 26,000+ India Innovates entries."
description: "How SarkarSathi groups citizen complaints by meaning, tracks an MLA's promises and answers from its own records. Architecture, code and honest limits."
question: Can a citizen complaint survive a municipal office?
year: 2026
period: Jan – Mar 2026
role: Sole technical member, 5-person remote team
license: MIT
stack: [Python, FastAPI, Gemini, SQLite, sqlite-vec]
topics: [AI, Civic tech]
keywords: [duplicate complaint detection, citizen grievance management, complaint clustering, sqlite-vec, sentence embeddings, constituency management, civic tech India]
updated: 2026-12-22
links:
  source: https://github.com/vassu-v/india-innovates-CivicNTech
stats:
  - { value: Top 1k, label: "Of 26,000+ India Innovates entries" }
  - { value: "5", label: Person team, sole technical lead }
  - { value: "6", label: GitHub stars }
  - { value: "3", label: Forks }
images:
  - src: sarkarsathi_cm.webp
    alt: Team demoing SarkarSathi on laptops to the Chief Minister of Delhi
    caption: Demoing SarkarSathi to the Chief Minister of Delhi.
featured: true
order: 2
home:
  order: 2
  side: "top 1,000 / 26k"
---

An MLA is an elected member of an Indian state assembly. Their office often runs on a WhatsApp group, an assistant with a diary, and a spreadsheet that's out of date. Complaints go in. Promises get made. Nobody can say which ones are still open.

SarkarSathi is a second memory for that office. It groups complaints that are really the same problem, keeps count of every promise and how late it is, and answers questions from the office's own records.

## Why complaints and promises get lost

Six people in one ward report the same blocked drain. One says "drainage overflowing", one says "sewage water on the main road", one says "road is flooded". In a spreadsheet that's six rows. Nobody notices it's one drain, so nobody treats it as urgent.

Promises go the same way. "I'll speak to the commissioner this week" is said in a meeting, written in a notebook, and remembered when the citizen comes back angrier.

Neither is a hard AI problem. They're bookkeeping problems nobody has time for.

## Grouping complaints by meaning

Each complaint is turned into an embedding, a list of 384 numbers that stands for what the text means. The [issue engine](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/issue_engine.py#L170-L187) then looks for the closest existing group:

```sql
SELECT v.cluster_id, vec_distance_cosine(v.embedding, ?) as distance
FROM vec_clusters v
INNER JOIN clusters c ON v.cluster_id = c.id
WHERE REPLACE(REPLACE(LOWER(c.ward), ' ', ''), 'ward', '') IS ?
ORDER BY distance ASC
LIMIT 1
```

The `WHERE` line does the quiet work. A drain complaint in Ward 42 must never join a drain group in Ward 17, however similar the words are. They're different drains and different engineers. "Ward 8", "ward8" and "8" also have to count as the same place, because people type all three.

If the match is close enough, the group gets one heavier. [Three complaints make it urgent and five make it critical](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/issue_engine.py#L122-L128). The original complaint is always kept as its own record, so each citizen can still be called back.

The [test](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Core/issue-engine/test_issue_engine.py#L12-L60) files six differently worded drain complaints and one about a street light. The six have to end up as one critical issue, and the light has to stay on its own.

## Turning a meeting into a list of promises

Upload a meeting transcript and Gemini [pulls out](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/commitment_engine.py#L163-L210) each commitment, question and action, with who it's for, which ward, and by when.

Two things make that usable:

People rarely say a date
: So the engine [fills one in](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/commitment_engine.py#L95-L107). A commitment gets seven days, an action five, a question three. A promise with no deadline is one nobody can call late.

The model will fail at some point
: When it does, [a simple pattern match](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/commitment_engine.py#L211-L255) takes over and catches lines that start with "I will" or "I need to". Worse, but better than an empty list.

Once an hour, [a background job](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/main.py#L15-L22) works out how late everything is. [The ladder](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/commitment_engine.py#L358-L372) is short enough to explain to anyone:

| Days late | Weight | Urgency |
|---|---|---|
| Not late | 1 | Normal |
| 1 to 3 | 2 | Normal |
| 4 to 7 | 3 | Urgent |
| 8 to 14 | 5 | Critical |
| 15 or more | 8 | Critical |

Complaints are left out of this on purpose. Their weight means how many people complained. A promise's weight means how late it is. Mix the two and the to-do list stops meaning anything.

## A chatbot that answers from the office's records

"Am I ready for tomorrow's meeting?" needs two kinds of memory: what's open right now, and how things went before. So the [chat](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/rag_engine.py#L273-L308) builds its context from both. Live items come from plain SQL. Past facts come from a vector search.

The history builds itself. When a promise is closed, [a short record](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/commitment_engine.py#L495-L526) goes into the searchable memory: what was promised, to whom, how long it took, whether it was late, how many extensions it got. The longer it's used, the clearer it gets which department answers and which one doesn't.

Not every message needs all that. "Thanks" shouldn't trigger a database search. [A small router](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/rag_engine.py#L56-L87) compares each message with a few greetings, on the machine, and decides how much work it deserves.

## An advisor that can look things up

The suggestions page goes one step further. The model gets the current state and [eight lookups](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/rag_engine.py#L489-L498) it may ask for, such as a department's track record or everything overdue. It can use two, then has to give its advice.

It never writes SQL. It names a lookup, and [the code runs a fixed query](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/rag_engine.py#L357-L421). A name that isn't on the list gets an error. The page also shows which lookups it made, so a piece of advice can be checked before anyone acts on it.

The weekly digest has [no AI in it at all](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/digest_engine.py#L14-L20). It's the leader's own record, and a language model would be tempted to soften it.

## Decisions I'd make again

SQLite instead of Postgres
: One file, no server and no credentials. That's three fewer things to break on demo day, and three fewer reasons for an office to give up on the setup.

A small embedding model
: `all-MiniLM-L6-v2` runs on an ordinary CPU, so complaint grouping needs no API key and no internet.

One function for every AI call
: [`ai.py`](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/ai.py#L9-L24) is 24 lines. Swapping Gemini for a local model means changing one file.

## What isn't finished

- It still uses Gemini. Meeting notes from a politician's office shouldn't leave the building, so a local model has to come before any real use.
- The matching is loose. [The similarity bar is 0.35](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/issue_engine.py#L13), which catches different wording but can also join two complaints that only sound alike. There's no way to split a group by hand yet. On 30 harder, made-up complaints it found only 28% of the true pairs, and [naming the problems worked far better](/blog/sqlite-vec-duplicate-complaints/). That change isn't in the project yet.
- The embedding model is trained mostly on English, and a lot of complaints in Delhi won't be in English.
- Uploads are text transcripts only. No audio.
- There's no login. It was built to be demoed on one machine.
- I also wrote [a meeting classifier](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Core/ingestion-engine/ingestion_engine.py#L136-L156) that works without any language model. The app ended up using Gemini for that step, and the classifier is still sitting in the repo.

## Where it got to

SarkarSathi was a national semi-finalist at India Innovates 2026: top 1,000 of more than 26,000 entries. We demoed it to the Chief Minister of Delhi, and the event was [covered by the Times of India](https://timesofindia.indiatimes.com/city/delhi/youth-innovators-should-contribute-to-building-delhi-2-0-cm-rekha-gupta/articleshow/129871895.cms). I was the only technical member of a five-person remote team.

The people, wards and complaints in the demo are [made up](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/docs/STORY.md). The code is MIT licensed, and the [setup steps are in the readme](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Readme.md).

## Common questions

### How do you find duplicate citizen complaints automatically?

Turn each complaint into an embedding and compare it with the groups that already exist in the same ward. If the closest one is similar enough, the complaint joins it. If not, it starts a new group. The place check matters as much as the meaning: two blocked drains in two wards are two jobs.

### Can you do vector search without a vector database?

Yes. SarkarSathi uses [sqlite-vec](https://github.com/asg017/sqlite-vec), an extension that adds vector search to an ordinary SQLite file. One ward office doesn't have millions of rows, so a separate database server would only be one more thing to run. If the extension is missing, [the code](https://github.com/vassu-v/india-innovates-CivicNTech/blob/562a0951a5d42b644a4a21fc6ace4c8ba3b2f894/Project/issue_engine.py#L188-L228) falls back to comparing the groups in memory.

### What similarity threshold should you use for complaints?

There's no number that works everywhere. SarkarSathi uses a cosine similarity of 0.35, which is low, because people describe the same drain in very different words. A low bar joins more true duplicates and also more false ones. Start with your own complaints, look at the wrong matches, and move it from there.

### Is it constituency management software?

It does the core of that job for one office: complaints, promises, deadlines and a weekly digest. It's a working prototype from a hackathon and not a finished product. It has no login, and it expects text in English.
