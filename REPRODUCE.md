# Run TopicLLM

Every command, from the free install check to the final report. Part A reruns the Trump tutorial; Part B uses your own text. The four human decisions are marked **🟧 You decide**. An agent prepares the evidence for those steps and then stops; it never supplies them.

## 0. Install and check

Clone your [fork](https://github.com/jethomasphd/TopicLLM/fork) and open a terminal at the repository root. Use Python 3.11 or newer and choose the block for your shell. Keep this shell open for the later commands.

```bash
# macOS / Linux
python3 -m venv .venv
. .venv/bin/activate
python -m pip install .
topicllm --profile quickcheck --output-dir runs/quickcheck
```

```powershell
# Windows PowerShell
py -3 -m venv .venv
$env:PATH = (Resolve-Path .venv\Scripts).Path + ';' + $env:PATH
python -m pip install .
topicllm --profile quickcheck --output-dir runs/quickcheck
```

The quickcheck verifies the bundled archive's hashes, IDs, dates and counts. It is free and offline, and it checks the installation, not the science. Record `git rev-parse HEAD` and `python -m pip freeze` with your run.

Topic discovery needs the ML extra: `python -m pip install ".[ml]"`. It runs locally and makes no paid calls. A Windows/Python 3.12 lock file is in `dtm_pipeline/requirements-lock-windows-py312.txt`.

## Part A · The Trump tutorial

One archive, two windows, both inclusive: topics are discovered in the campaign (**2015-06-16 to 2016-11-08**, 7,805 posts) and measured in the first term (**2017-01-20 to 2021-01-08**, 26,239 posts). The 372 posts between them belong to neither window.

```bash
cp examples/campaign-presidency-config.json research-config.json   # set output_dir to a new folder
topicllm --profile research --config research-config.json --stages all --plan
```

`--plan` prints record counts, planned calls and a rough cost for each paid stage, and runs nothing.

### 1. Discover

```bash
topicllm --profile research --config research-config.json --stages 1
```

The search makes 50 base fits and reduces each to every topic ceiling from 2 to 25 (1,200 candidates), keeping every score, size and assignment. **The selection rule:** a candidate is eligible only if no topic holds more than half of the assigned documents (`max_topic_share`, default 0.5) and it has at least `min_topics` topics (default 2). Among eligible candidates, the highest c<sub>v</sub> coherence wins. The unconstrained winner is still recorded, and `stage1/selection_sensitivity.json` shows which candidate wins across thresholds. Declare stricter values in the config before you run, not after.

**🟧 You decide:** read the selected topics' original posts and outliers. To adopt a different saved candidate, run `python scripts/select-campaign-candidate.py --help` (installed command: `topicllm-select-candidate`). It records your rationale and keeps the automatic choice. Never tune discovery against first-term results.

### 2. Name

Set `OPENAI_API_KEY` in your local shell environment before paid steps. Keep the key out of config files, Git and conversations with your agent. OpenAI receives topic words and your domain description for naming, and the full document and approved codebook for each LLM classification.

```bash
topicllm --profile research --config research-config.json --stages 2,3 --plan
topicllm --profile research --config research-config.json --stages 2,3 --budget-usd YOUR_TOTAL
```

The tutorial uses 500 calls per topic at temperature 0.5. Raw ballots and tallies are kept. The budget covers every attempt in the run folder, including retries and resumed runs; when it runs out, work stops and nothing is invented to fill the gap.

### 3. Define

**🟧 You decide (two researchers):** open `stage3/synthesis_workspace.html` inside the run folder. Read the original posts, the outliers, the words and the ballots. Combine topics that share a meaning, keep distinct ones apart, and write the codebook: each theme's definition, what to include and exclude, examples, and a rule for picking one primary theme. Save the completed `TopicLLM-human-synthesis.json` export in the Git-ignored `runs/` folder, then import it.

```bash
python scripts/import-synthesis.py --config research-config.json --review runs/TopicLLM-human-synthesis.json --output-config research-approved.json
```

The importer records the two reviewers named in the completed export and binds their approval to the source, windows, assignments, ballots, map and codebook. Changing any of these voids the approval. The residual label is exactly `The text does not fit into any of these themes`. Use `research-approved.json` from here on.

### 4. Check

#### Draw the two samples

Agree the sample sizes before development. The tutorial used 100 development and 250 held-out posts. From the repository root, create the packets in a fresh Git-ignored folder. The sampler draws the held-out sample first, at random from the target, then excludes its IDs and exact texts from development. For another run, choose a new folder and change the paths below together.

```bash
python scripts/prepare-annotations.py --config research-approved.json --output private/annotations --development-n 100 --evaluation-n 250
```

Set these three fields in the existing `research-approved.json`, keeping the other settings. The sampler has created the manifest and the two blank coding pages. The completed CSVs will come from the researchers in the next steps.

```json
{
  "annotation_manifest": "private/annotations/sampling_manifest.json",
  "development_csv": "private/annotations/development-adjudicated.csv",
  "benchmark_csv": "private/annotations/evaluation-adjudicated.csv"
}
```

#### Code the development sample and freeze the classifier

**🟧 You decide (two coders).** Each coder opens `private/annotations/development.html` independently, enters their own name, and codes every text without seeing the other person's labels or the model's answers. Keep `evaluation.html` unopened until the classifier is frozen. The page exports `development-<coder-name>.csv`, using hyphens for spaces in the name. Save the two exports under `private/annotations/` and rename them `development-coder-1.csv` and `development-coder-2.csv` for the commands below. Keep the reviewer names and all labels inside the files exactly as exported.

```bash
python scripts/prepare-annotations.py --config research-approved.json --reviewer-exports private/annotations/development-coder-1.csv private/annotations/development-coder-2.csv --output private/annotations/development-merged.csv
python scripts/prepare-adjudication.py --config research-approved.json --source private/annotations/development-merged.csv --phase development --output private/annotations/development-adjudication.html
```

Together, open `private/annotations/development-adjudication.html`, resolve each disagreement, record the reason, and confirm the decisions. Save the page's `development-adjudicated.csv` export under `private/annotations/`. Check it against the independent labels and codebook, then record the actual review. Replace both quoted name placeholders with the names in the two original exports. Use the approved total run budget in place of `YOUR_TOTAL` after reviewing the plan.

```bash
python scripts/prepare-adjudication.py --config research-approved.json --source private/annotations/development-merged.csv --phase development --check private/annotations/development-adjudicated.csv
topicllm --profile research --config research-approved.json --record-annotations private/annotations/development-adjudicated.csv --reviewers "ACTUAL_CODER_1" "ACTUAL_CODER_2"
topicllm --profile research --config research-approved.json --stages 4 --stage4-action development --plan
topicllm --profile research --config research-approved.json --stages 4 --stage4-action development --budget-usd YOUR_TOTAL
```

When development finishes, the run's `stage4/classifier_selection.json` records the chosen classifier and frozen specification. Leave the selection, codebook and development evidence intact.

#### Test the frozen classifier on held-out texts

Once that selection file exists, the two coders independently code `private/annotations/evaluation.html` under the same conditions. Save the two `evaluation-<coder-name>.csv` exports in `private/annotations/` and rename them `evaluation-coder-1.csv` and `evaluation-coder-2.csv`. Merge them and create the joint review page.

```bash
python scripts/prepare-annotations.py --config research-approved.json --reviewer-exports private/annotations/evaluation-coder-1.csv private/annotations/evaluation-coder-2.csv --output private/annotations/evaluation-merged.csv
python scripts/prepare-adjudication.py --config research-approved.json --source private/annotations/evaluation-merged.csv --phase evaluation --output private/annotations/evaluation-adjudication.html
```

Together, open `private/annotations/evaluation-adjudication.html`, resolve the disagreements, record the reasons and confirm. Save the exported `evaluation-adjudicated.csv` under `private/annotations/`. Check and attest this second CSV using its own two actual coder names. Each attestation writes a `.review.json` file beside its completed CSV. Keep both.

```bash
python scripts/prepare-adjudication.py --config research-approved.json --source private/annotations/evaluation-merged.csv --phase evaluation --check private/annotations/evaluation-adjudicated.csv
topicllm --profile research --config research-approved.json --record-annotations private/annotations/evaluation-adjudicated.csv --reviewers "ACTUAL_CODER_1" "ACTUAL_CODER_2"
topicllm --profile research --config research-approved.json --stages 4 --stage4-action validate --plan
topicllm --profile research --config research-approved.json --stages 4 --stage4-action validate --budget-usd YOUR_TOTAL
```

For both the same-corpus and separate-period designs, keep the sampling manifest, both independent exports, adjudication reasons and attestations for each phase. Version 0.7.0 checks the source IDs and texts, allowed labels, codebook-bound attestations, frozen classifier specification, and absence of shared IDs or exact texts between phases. With the paths above, it also checks the target selection and sample IDs against the manifest. For a transfer study (`require_disjoint_windows: true`), the software requires that manifest and both reviewers' original label columns. A same-corpus configuration can run without those fields. Following the two-person procedure and retaining its records is therefore essential to that design as well.

The gate requires agreement strictly above 0.85 and, for every theme, positive support and nonzero recall. **🟧 You decide (both researchers):** read the per-theme precision and recall, the confusion counts and the individual errors. If it passes, record acceptance only when both researchers have reviewed and accepted the errors. If it fails, revise using development evidence, freeze the revised classifier and test it on a **fresh** held-out sample. An opened test set is no longer independent.

### 5. Report

After a passing evaluation, replace the two name placeholders with the researchers who reviewed and accepted its errors. Review the classification plan before using the approved total budget. If the frozen classifier is the Boolean dictionary, it labels texts locally. With the OpenAI backend configured, the v0.7.0 CLI still requests an API key and budget and its plan estimates model calls even for that local classification.

```bash
topicllm --profile research --config research-approved.json --record-validation-review --reviewers "ACTUAL_RESEARCHER_1" "ACTUAL_RESEARCHER_2"
topicllm --profile research --config research-approved.json --stages 4 --stage4-action classify --plan
topicllm --profile research --config research-approved.json --stages 4 --stage4-action classify --budget-usd YOUR_TOTAL
topicllm --profile research --config research-approved.json --stages 5
```

`stage5/theme_counts.csv` gives every theme's count, the common denominator and its share, including zero-count themes and the residual. Every target ID must appear exactly once, and failed responses block the report rather than becoming "fits no theme." The residual mixes off-codebook content with classifier misses, so it cannot by itself show that a theme is absent.

**In the recorded tutorial,** the check failed at 70% agreement. The author recorded a demonstration-only exception ([`demonstration_exception.json`](docs/data/trump/campaign/demonstration_exception.json)) so that stage 5 could be shown; its shares stay labeled as unvalidated model-assigned shares. The tutorial's finding comes from the human-coded random sample instead: `python scripts/estimate-human-sample-prevalence.py`. Never create such an exception without the investigator's explicit decision.

## Part B · Your own text

Put your CSV in the local `private/` folder (ignored by Git), or use a local path outside the repository. Use one row per document and a column of text. To restrict discovery or measurement to a time window, include a `date` column with `YYYY-MM-DD` values.

Copy `examples/your-data-config.json` to `my-config.json`. Edit `input_csv`, `text_column`, `domain_context` and `output_dir`. A relative path is resolved from the directory where you run the command. If the CSV has a stable ID column such as `response_id`, add `"id_column": "response_id"` to use it. An existing `post_id` column is recognized automatically. Without an ID column, the starter uses row positions, so preserve the source file and row order for the duration of the study.

From the repository root, in the same shell as the installation:

```sh
topicllm --profile research --config my-config.json --stages all --plan
```

Check the selected record count and cost estimate. Follow steps 1–3 with `my-config.json` in place of `research-config.json`. After importing the researchers' synthesis, use the approved configuration it produces for steps 4 and 5.

- **Stopwords:** `"stopwords_file": null` uses NLTK's English list. The bundled default adds Twitter tokens (`rt`, `https`, `amp`, `realdonaldtrump`) and warns you if you use it on other data.
- **Time windows.** With the starter settings, discovery and measurement use the same documents. Set the two windows when the research question calls for separate periods.
- **Naming budget:** 100–200 votes per topic usually show the same leading names as 500.
- **Cost:** the full-corpus classification dominates. In the tutorial, 26,263 calls of about 1,600 prompt tokens cost $107 with GPT-4o. `--plan` estimates yours from your codebook and document lengths.
- `examples/sample-reviews.csv` has 40 synthetic rows to show the format; it is too small for real discovery.

## Evidence to keep

Keep the commit, dependencies, config, seeds, embedding revision, stopwords, every candidate and the selection record, ballots, the human synthesis and codebook, both coders' labels and the adjudication, the frozen classifier, the evaluation and acceptance records, classifications, counts and `api_ledger.sqlite`. Load fitted-model pickles only in the environment that made them. Seeds support repetition in one environment; they don't guarantee identical clusters or LLM answers across hardware, libraries or model revisions.

## Maintainer checks

```bash
python -m pip install ".[dev]"
python -m pytest dtm_pipeline/tests -q
node --test tests/*.test.mjs
node scripts/verify-sources.mjs
python scripts/check-published-metrics.py
python scripts/check-publication-privacy.py
```

Building and publishing the site, figures, paper and package is covered in [MAINTAINING.md](MAINTAINING.md).
