<p align="center"><img src="docs/assets/topicllm-mark.svg" width="64" alt=""></p>
<h1 align="center">TopicLLM</h1>
<p align="center"><b>You’ve spotted a theme. How common is it?</b></p>
<p align="center"><a href="https://topicllm.dev/">Project website</a> · <a href="#use-your-own-data">Start with your data</a> · <a href="#try-the-free-offline-check">Run without an agent</a> · <a href="#papers-and-downloads">Papers and downloads</a></p>

TopicLLM is open-source Python software for descriptive content analysis of survey responses, public comments, and social posts. Your coding agent runs the software to group similar texts. Your team reads examples and writes a codebook defining each theme. Two researchers independently label a sample and resolve disagreements. Comparing their decisions with the model’s labels helps you judge whether to use it to count the rest.

> **Research pilot.** TopicLLM grew out of Jacob E. Thomas's UT Austin dissertation and its two studies of alcohol-related Twitter posts during COVID-19. Independent validation is still needed. [Research library](https://topicllm.dev/research/) · [Replication reports](https://github.com/jethomasphd/TopicLLM/issues)

## Papers and downloads

The PDF and Word files for all three articles are in [`docs/preprints/`](docs/preprints/). The full dissertation PDF is at the repository root.

| Work | What it covers | Manuscript |
|---|---|---|
| **Full dissertation** · Jacob Edward Thomas, UT Austin, 2025 | *Alcohol Marketing on Social Media During the COVID-19 Pandemic*. Includes both studies, their references and the appendices. | [PDF · 304 pages](THOMAS-PRIMARY-2025.pdf?raw=true) |
| **Study 1** · Chapter 4 preprint · Jacob E. Thomas | Which themes did alcohol brands use on Twitter, and how did their prevalence and sentiment vary across pandemic periods? | [PDF](docs/preprints/Thomas_et_al_Paper1_Alcohol_Marketing_on_Twitter_During_COVID-19.pdf?raw=true) · [Word](docs/preprints/Thomas_et_al_Paper1_Alcohol_Marketing_on_Twitter_During_COVID-19.docx?raw=true) |
| **Study 2** · Chapter 5 preprint · Jacob E. Thomas | How did potential exposure to alcohol marketing relate to what users posted later about alcohol delivery and drinking in isolation? | [PDF](docs/preprints/Thomas_et_al_Paper2_Alcohol_Information_Dynamics_During_Crisis.pdf?raw=true) · [Word](docs/preprints/Thomas_et_al_Paper2_Alcohol_Information_Dynamics_During_Crisis.docx?raw=true) |
| **Methodology paper** · Jacob E. Thomas | *TopicLLM: software for turning short texts into human-defined, checked themes*. Explains what the agent runs, where researchers make decisions and how to check the resulting counts. | [Read online](https://topicllm.dev/paper/) · [PDF](docs/preprints/TopicLLM_Software_Paper_2026-11-23.pdf?raw=true) · [Word](docs/preprints/TopicLLM_Software_Paper_2026-11-23.docx?raw=true) |

**[Download all four works (ZIP)](https://topicllm.dev/downloads/topicllm-manuscripts.zip)**. The bundle includes the standalone chapter preprints and [submission notes](https://topicllm.dev/preprints/submission-notes.txt) with titles, bylines, abstracts and links to the appendices. To read the original dissertation pages, open [Chapter 4 (Study 1)](https://topicllm.dev/studies/1/) or [Chapter 5 (Study 2)](https://topicllm.dev/studies/2/).

## Use your own data

1. [Fork TopicLLM](https://github.com/jethomasphd/TopicLLM/fork), clone your fork and open that local folder in your coding agent.
2. Put your CSV in the local `private/` folder (create it if needed). Git ignores that folder. One row is one document. A text column is enough to get started.
3. Give the agent the instruction below, replacing the question, file name and column name.

```text
Read AGENTS.md and REPRODUCE.md. My research question is QUESTION.
My CSV is private/FILE.csv and its text column is TEXT_COLUMN.
Set up TopicLLM, run the offline quickcheck and prepare a plan for my data.
Show me the record count, what would be sent to OpenAI, and the estimated cost.
Wait for my budget before paid calls. Stop for human review of the topics,
codebook, independent coding and classifier. Keep my data and outputs out of Git.
```

The files are read locally. When you approve OpenAI calls, naming sends topic words and your description of the collection. LLM classification sends each text it classifies with the approved codebook. The [setup guide](https://topicllm.dev/use/) and [stage commands](REPRODUCE.md) also support running the analysis yourself.

## What you are looking at

The [methodology paper](https://topicllm.dev/paper/) explains how the Python workflow turns topic clusters into checked theme counts. The [dissertation and original studies](https://topicllm.dev/research/) show where the method came from. The [worked tutorial](https://topicllm.dev/tutorial/) lets you practice on a different public dataset.

The example asks whether themes found in Donald Trump's **first presidential campaign** also appear during his **first term**. It discovers topics in campaign posts from June 16, 2015 to Election Day 2016, then applies human-defined themes to posts from January 20, 2017 through the archive's end on January 8, 2021. It shows the method on a familiar public corpus; it does not reproduce the dissertation's findings.

A **topic** groups texts with similar language. A **theme** is a meaning researchers define after reading those texts. A **codebook** records definitions, inclusion and exclusion rules, and examples. Several topics can become one theme. The classifier applies that codebook, and its assignments are checked against human coding before they can support research claims.

<picture>
  <source media="(max-width: 640px)" srcset="docs/assets/figures/pipeline-narrow.svg">
  <img src="docs/assets/figures/pipeline.svg" alt="The five-stage workflow: discover topics, propose names, define themes with human review, check classifications against human coding, and report theme shares." width="100%">
</picture>

## Try the free, offline check

From the root of your local clone, use Python 3.11 or newer. Choose the block for your shell.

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

This checks the bundled 34,416-post archive and its recorded hashes. It makes no API calls and does not rerun the model or validate the science. To install without a checkout, download the wheel from a [tagged release](https://github.com/jethomasphd/TopicLLM/releases); see the [package guide](dtm_pipeline/README.md).

Topic discovery needs the ML extra (`python -m pip install ".[ml]"`) and runs locally. To prepare your own analysis, copy [`examples/your-data-config.json`](examples/your-data-config.json), set its file path and text column, then follow [Part B of the run guide](REPRODUCE.md#part-b--your-own-text). A plan makes no model calls.

## The five steps

| Step | What happens | Who decides |
|---|---|---|
| **Discover** | BERTopic groups similar texts; the tutorial searches 1,200 settings and applies a declared selection rule | A person reads the posts and adopts a solution |
| **Name** | An LLM names each topic hundreds of times; the most common name is a proposal | — |
| **Define** | Researchers can combine topics into themes and write a codebook: definitions, inclusions, exclusions and a rule for texts that fit several themes | **People** |
| **Check** | A classifier, chosen on a practice sample, is tested against two independent human coders on a held-out random sample (target: >85% agreement, every theme found) | **People** accept or reject it |
| **Report** | Theme shares across the target corpus, every theme and the residual, one shared denominator | — |

Four human decisions are required: adopting topics, approving the codebook, completing independent human coding with adjudication, and accepting the classifier after reviewing its errors. The [protocol](docs/protocol.json) records the stages and gates in machine-readable form.

## What the example shows

Two independent human coding passes, followed by adjudication, classified a random sample of 250 first-term posts. **84% fit a campaign theme** (95% CI 79–88%). The human passes agreed on 68% before adjudication; the frozen LLM classifier matched the resulting consensus on 70%, below its declared agreement requirement. Its full-corpus assignments are retained as an unvalidated teaching demonstration. The [tutorial](https://topicllm.dev/tutorial/#check) shows the check; the [paper's limitations](https://topicllm.dev/paper/#limits) explain what must change before using such measurements for research.

<details>
<summary><b>Recorded example: API calls and cost</b></summary>

| Step | Calls | Cost |
|---|---:|---:|
| Naming: 500 votes × 12 topics, plus two discarded attempts | 9,808 | $3.80 |
| Choosing the classifier (100 practice posts) | 100 | $0.41 |
| The held-out check (250 posts) | 250 | $1.02 |
| Classifying all 26,239 first-term posts | 26,263 | $107.24 |
| **Total** (GPT-4o, recorded list prices) | **36,421** | **$112.47** |

These are the completed example's costs, not a quote for another corpus. Start with `--plan` and set your own budget.

</details>

## Reproduce the tutorial metrics

No private data or API calls needed:

```bash
python scripts/check-published-metrics.py          # agreement, κ, intervals, per-theme metrics
python scripts/estimate-human-sample-prevalence.py # the 84% and every theme share
python scripts/apply-selection-rule.py             # the topic-selection rule on all saved candidates
```

The recorded evidence lives in [`docs/data/trump/campaign/`](docs/data/trump/campaign/). Individual human labels, adjudication notes and post-level predictions are kept private; the published aggregate counts reproduce every metric.

## Repository map

| Path | What it is |
|---|---|
| [dtm_pipeline/](dtm_pipeline/) | The Python package, command-line tools, and local review and coding interfaces |
| [examples/](examples/) | Tutorial and own-data configurations, plus a small synthetic CSV |
| [docs/](docs/) | The website, paper, figures, data cards, and tutorial evidence |
| `scripts/` | Builders (figures, tutorial, shell, PDF, guide index) and checkers |
| `worker/` | The Cloudflare Worker: live lab, Ask guide, quotas |
| Root `S1–S3`, `THOMAS-PRIMARY-2025.pdf` | The original dissertation and its supplements, protected byte for byte |

## License and citation

Code: MIT. Documentation: CC BY 4.0. Trump posts: "Data files © Original Authors" per the [Kaggle source](https://www.kaggle.com/datasets/codebreaker619/donald-trump-tweets-dataset); not relicensed here. See [LICENSE-CONTENT.md](LICENSE-CONTENT.md) and [CITATION.cff](CITATION.cff). Questions and replication reports: [issues](https://github.com/jethomasphd/TopicLLM/issues).
