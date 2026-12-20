# When does greedy packing miss a better combination?

Open `index.html` to try the same question with a window of 66 and a reserve
of 24. Both selections use 42 demo units (words and punctuation). Move the
slider to see when the scores match. Reset example restores the original inputs.

Run `npm ci`, then `npm run demo -- --compare "installation appointment" 70 24`.
With 46 input tokens available, greedy takes A1 (44 tokens, score 0.344).
Taking A3 and A2 together uses 46 tokens and scores 0.444.
The table shows source IDs, total cosine score and input tokens for each strategy.
Try a different window or question. A zero gap means greedy matched the best score.

For up to 12 matching passages the CLI checks subsets in retrieval order using
the same duplicate rules, full prompt tokenizer and reserved reply space as the demo.
Ties favor fewer tokens. Summed similarity does not measure answer quality.
