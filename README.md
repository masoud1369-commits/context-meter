# Context Meter

**[Try it live](https://masoud1369-commits.github.io/context-meter/)** · [راهنمای فارسی](README.fa.md) · [Download the playground](https://github.com/masoud1369-commits/context-meter/archive/HEAD.zip)

**What should a retrieval system drop when the prompt is almost full?** Explore the decision for every passage, from cosine score to final prompt. Eight invented English and Persian support records. No API key, model download or customer data.

![Interactive context budget and ranked passages](preview.png)

## Try it

Open `index.html` in a browser. Move the slider, try **نصب فیبر**, or reserve more room for the reply. The browser uses a transparent teaching counter (words and punctuation). For actual **cl100k_base** tokens use Node.js 22:

```sh
npm ci
npm test
npm run demo -- "Fiber installation" 80 24
npm run demo -- "نصب فیبر" 100 25
```

The two numbers are the total window and reply reserve. At 80, the English example takes **55 input tokens**, leaves 24 for the reply and one free. A4 repeats A3. A1 fits but A2 does not. Lower the window to 72: A1 now costs too much, yet the shorter A2 fits. Stopping at the first overflow would lose that evidence.

## Design choices

- [Retrieval](engine.js): normalize Arabic/Persian character variants, build sparse TF–IDF vectors, L2-normalize, and rank by dot product. This is lexical retrieval: synonyms and translations need shared terms or a different retriever.
- **Packing:** visit candidates in rank order. Skip zero scores and repeated text, then count the complete proposed prompt including citations and separators. Counting each chunk alone can miss boundary effects. Greedy selection does not guarantee the optimal subset.
- [CLI](cli.js): the tokenizer counts the assembled string, not provider chat wrappers or actual billed usage. There is no generation step. The reserve is a limit, not a prediction.

Replace [sample.js](sample.js) with records containing unique string IDs and text. For a different tokenizer, pass a synchronous string-to-count function as the fifth argument to `pack`. The full recount favors clarity for small corpora.

MIT · Masoud Moeini
