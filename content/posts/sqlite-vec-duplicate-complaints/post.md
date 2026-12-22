---
title: "Thirty complaints, five problems: teaching a database to spot duplicates"
seoTitle: "Grouping duplicate complaints with sqlite-vec"
summary: "I measured the similarity threshold in my complaint matcher. No value worked well. Comparing each complaint with a named problem got 26 of 30 right."
subtitle: "People describe one blocked drain in six different ways. The number I was relying on caught about a quarter of the matches."
date: 2026-12-13
updated: 2026-12-22
category: Building
tags: [sqlite, embeddings, python, ai]
featured: false
project: sarkarsathi
keywords: [sqlite-vec tutorial, duplicate complaint detection, cosine similarity threshold, group similar text with embeddings, all-MiniLM-L6-v2 threshold, vector search in SQLite, support ticket deduplication]
---

[SarkarSathi](/projects/sarkarsathi/) groups citizen complaints that are about the same problem. It turns each one into an embedding, finds the closest existing group in the same ward, and joins it if the similarity is at least 0.35.

That number passes the project's own test, which files six fairly similar sentences about one drain. So I tried it on harder ones.

## The test

Thirty made-up complaints about five problems in one ward: drains, street lights, garbage, water supply and roads. Six each, worded the way people talk. None of them share a template:

- "The road is flooded because the nala is blocked"
- "Dirty water standing outside our gate, terrible smell"
- "Gutter has been choked since last week and it overflows every evening"

The model is `all-MiniLM-L6-v2`, the same one the project uses. It runs on an ordinary laptop and took about 6 milliseconds per complaint.

## Every threshold was bad

The rule is the usual one: join the nearest group if it's close enough, or start a new one. I ran it 200 times with the complaints in a different order, because the order changes the groups.

| Threshold | Groups made (should be 5) | Pairs grouped correctly | True pairs found |
|---|---|---|---|
| 0.25 | 6.8 | 38% | 42% |
| 0.30 | 9.6 | 48% | 37% |
| 0.35 | 14.0 | 65% | 28% |
| 0.40 | 17.1 | 80% | 20% |
| 0.50 | 25.7 | 78% | 5% |

Set it low and drains join water supply. Set it high and nothing joins anything. At 0.35, the number in my code, it finds about a quarter of the pairs it should.

The reason shows up when you look at single pairs. These two are about the same broken road and score 0.11:

- "Huge potholes on the station road"
- "The tar has come off and stones are flying"

These two are about different problems and score 0.58:

- "Dirty water standing outside our gate, terrible smell"
- "Tap water is brown and smells"

No single line separates those. Two obvious fixes didn't help much either. Comparing with a group's average instead of its first complaint moved the best result a little. A newer small model, `bge-small-en-v1.5`, was no better.

## Name the problems instead

An office already knows what kinds of problem it handles. So write each one down in a sentence and ask which sentence a complaint is closest to. There's no threshold in that question.

It got **26 of 30** right. This is the whole thing, with [sqlite-vec](https://github.com/asg017/sqlite-vec) doing the search inside an ordinary SQLite file:

```python
import sqlite3, sqlite_vec
from fastembed import TextEmbedding

model = TextEmbedding("sentence-transformers/all-MiniLM-L6-v2")
embed = lambda texts: [sqlite_vec.serialize_float32(v.tolist()) for v in model.embed(texts)]

db = sqlite3.connect("complaints.db")
db.enable_load_extension(True)
sqlite_vec.load(db)
db.execute("""CREATE VIRTUAL TABLE IF NOT EXISTS problems USING vec0(
    embedding float[384] distance_metric=cosine, +name TEXT)""")

PROBLEMS = {
    "drain": "blocked drain, sewage or gutter overflowing",
    "street light": "street light not working, dark street",
    "garbage": "garbage or trash not collected",
    "water supply": "no water supply, dirty or low pressure tap water",
    "road": "pothole or broken road surface",
}
if not db.execute("SELECT count(*) FROM problems").fetchone()[0]:
    db.executemany("INSERT INTO problems(name, embedding) VALUES (?, ?)",
                   zip(PROBLEMS, embed(PROBLEMS.values())))

def classify(text):
    rows = db.execute("""SELECT name, distance FROM problems
        WHERE embedding MATCH ? AND k = 2 ORDER BY distance""", embed([text])).fetchall()
    (best, d1), (_, d2) = rows
    return best, d2 - d1  # a small gap means: ask a person
```

Install it with `pip install sqlite-vec fastembed`. On a Mac, the Python that ships with the system may refuse to load SQLite extensions, so use one from Homebrew or python.org.

The second number it returns is the useful part. It's the gap between the best match and the runner-up. Sending every complaint with a gap under 0.04 to a person meant checking 5 of the 30, and 3 of the 4 mistakes were among them.

## What it got wrong

- "Bins are overflowing and dogs are tearing the bags" went to drains. Overflowing is a drain word.
- "Dirty water standing outside our gate" went to water supply.
- "The tar has come off and stones are flying" went to garbage.
- "The kachra van does not come to our street anymore" went to street lights, and with a wide gap, so the check above misses it. The model doesn't know that *kachra* is Hindi for garbage. It saw "street".

That last one matters most here. This model learned mostly from English, and complaints in India mix languages in one sentence. Adding the common local words to each description is the cheap fix. A multilingual model is the proper one.

## How far to trust this

Thirty invented complaints is a small test. I also wrote the five descriptions after seeing them, so read 26 of 30 as a good case and not a promise. Run it on your own messages before you believe any number, including these.

Grouping by similarity still has a job: the complaints that fit no known problem. Those are where a new kind of trouble shows up first.
