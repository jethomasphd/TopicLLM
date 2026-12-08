# The `docs/` folder

This folder is the published website (https://topicllm.dev), plus the tutorial's public data and evidence.

The [homepage](https://topicllm.dev/) introduces the research question and the fork, CSV and agent workflow. The [worked tutorial](https://topicllm.dev/tutorial/) demonstrates the method on a public archive. The [software paper](https://topicllm.dev/paper/) is the current methods reference. The research page preserves the dissertation and its two original studies.

| Path | What it is |
|---|---|
| `index.html`, `home.css`, `vignette.css`, `js/vignette.js`, `js/home.js` | Researcher homepage with the fictional hospital review example, the README workflow diagram, the original Study 1 chart and the coding-agent instructions |
| `tutorial/`, `use/`, `research/`, `paper/`, `privacy/`, `studies/` | Interior pages. Their shared navigation is stamped in by `scripts/site_shell.py` |
| `style.css`, `guide.css`, `source-reader.css` | One site stylesheet, the Ask panel and the dissertation chapter reader |
| `js/site.js`, `js/lab.js`, `js/guide.js` | Shared behavior, the tutorial's live lab, and the Ask guide |
| `assets/figures/` | The figures used by the site, the paper and the README (`scripts/build-figures.py`) |
| `data/trump/corpus.csv` | The tutorial archive: 34,416 posts, 2015-06-16 to 2021-01-08 ([data card](data/README.md)) |
| `data/trump/campaign/` | The recorded tutorial: candidates, ballots, codebook, aggregate evaluation, human-sample shares, selection rule, classifier counts |
| [`preprints/`](preprints/) | PDF and editable Word files for Jacob E. Thomas’s two standalone chapter preprints and his methodology paper, plus [submission notes](preprints/submission-notes.txt). The [four-work collection](https://topicllm.dev/downloads/topicllm-manuscripts.zip) also includes the complete dissertation. |
| `protocol.json` | The machine-readable protocol |
| `guide/knowledge.md` | The Ask guide's briefing |

[MAINTAINING.md](../MAINTAINING.md) lists every builder and check.
