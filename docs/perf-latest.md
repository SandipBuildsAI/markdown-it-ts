# Performance Report (latest run)

## Environment

- Generated at: 2027-01-01T17:59:41.817Z
- Node.js: v24.22.2
- Platform: darwin arm64
- CPU: Apple M1 Pro
- CPU count: 10
- Commit: 146a0cf0a0aa433dbe3a12b5404a36dd8bf1a63a

## Corpus and comparison policy

- `stock-subset`: ATX headings, plain single-line paragraphs, flat tight bullet lists, and fenced code blocks. Paragraph text and flat list source repeat intentionally; headings and fenced code vary by section.
- `feature-mixed`: A high-density synthetic mix of emphasis, strong text, links, images, inline code, ordered and nested lists, blockquotes, tables, strikethrough, thematic breaks, escapes, and fenced code. Section text and URLs vary by index to avoid repeated-output cache bias; feature frequency is intentionally uniform and is not a claim about natural Markdown distributions.
- `real-world`: repository-owned MIT-licensed documents, reported per file.
- Fixed-configuration native API, tuned/best-of, and equivalent-output results are kept separate. Do not combine these sections into a general library ranking.

## Native API throughput by corpus

These rows use fixed configurations: default `MarkdownIt().parse()` / `MarkdownIt().render()`, upstream `markdown-it` defaults, and `@ox-content/napi` native parse/render APIs. The feature-mixed and real-world OX rows enable `tables` and `strikethrough` to more closely match markdown-it defaults. Implementation order rotates for every sample to avoid assigning a stable warmup, GC, or CPU-state advantage to one library.

Parse output is **not equivalent work**: markdown-it-ts returns mutable markdown-it-compatible `Token[]`, while OX returns an object containing an mdast JSON string. These rows describe native API throughput only and are not ranked into an overall winner.

### Synthetic stock subset

ATX headings, plain single-line paragraphs, flat tight bullet lists, and fenced code blocks.
Paragraph text and flat list source repeat intentionally; headings and fenced code vary by section.
This is a specialized fast-path benchmark, not a proxy for general Markdown performance.

| Actual chars | TS parse | markdown-it parse | OX parse | TS parse path | TS render | markdown-it render | OX render | TS render path | HTML equal? |
|---:|---:|---:|---:|:--|---:|---:|---:|:--|:--|
| 5,011 | 0.0480ms | 0.1856ms | 0.0375ms | stock-fast | 0.0224ms | 0.2333ms | 0.0338ms | stock-fast | no |
| 20,085 | 0.1207ms | 0.7321ms | 0.1475ms | stock-fast | 0.0746ms | 0.9052ms | 0.1349ms | stock-fast | no |
| 50,084 | 0.3121ms | 1.8237ms | 0.3947ms | stock-fast | 0.1836ms | 2.3264ms | 0.3315ms | stock-fast | no |
| 100,126 | 0.7448ms | 3.8808ms | 0.7683ms | stock-fast | 0.3662ms | 4.8292ms | 0.6834ms | stock-fast | no |
| 200,073 | 1.1127ms | 8.1613ms | 1.5175ms | stock-fast | 0.7232ms | 10.46ms | 1.3677ms | stock-fast | no |
| 500,121 | 4.9323ms | 23.41ms | 3.7766ms | stock-fast | 2.4667ms | 32.58ms | 3.3444ms | stock-fast | no |
| 1,000,068 | 14.15ms | 56.39ms | 7.3813ms | stock-fast | 5.0418ms | 69.68ms | 6.7069ms | stock-fast | no |

First recorded HTML difference at index 3:

- markdown-it-ts: `<h2>Section 0</h2>\n<p>Lorem ipsum dolor sit amet, consectetur a`
- @ox-content/napi: `<h2 id="section-0">Section 0</h2>\n<p>Lorem ipsum dolor sit amet`

### Synthetic feature-mixed

A high-density synthetic mix of emphasis, strong text, links, images, inline code, ordered and nested lists, blockquotes, tables, strikethrough, thematic breaks, escapes, and fenced code.
Section text and URLs vary by index to avoid repeated-output cache bias; feature frequency is intentionally uniform and is not a claim about natural Markdown distributions.

| Actual chars | TS parse | markdown-it parse | OX parse | TS parse path | TS render | markdown-it render | OX render | TS render path | HTML equal? |
|---:|---:|---:|---:|:--|---:|---:|---:|:--|:--|
| 5,193 | 0.2314ms | 0.2799ms | 0.0529ms | general | 0.2367ms | 0.3363ms | 0.0484ms | token-renderer | no |
| 20,125 | 0.6808ms | 0.9922ms | 0.2041ms | general | 0.8277ms | 1.2685ms | 0.1860ms | token-renderer | no |
| 50,025 | 1.6708ms | 2.4590ms | 0.5354ms | general | 2.0484ms | 3.1614ms | 0.4547ms | token-renderer | no |
| 100,450 | 3.6351ms | 5.3402ms | 1.0297ms | general | 4.5209ms | 6.7869ms | 0.9154ms | token-renderer | no |
| 200,109 | 8.8106ms | 10.69ms | 1.9873ms | full-chunk | 10.89ms | 14.10ms | 1.8090ms | token-renderer | no |

First recorded HTML difference at index 3:

- markdown-it-ts: `<h2>Feature section 0</h2>\n<p>Paragraph 0 uses <em>emphasis</em`
- @ox-content/napi: `<h2 id="feature-section-0">Feature section 0</h2>\n<p>Paragraph `

### Repository-owned real-world documents

Each MIT-licensed document is measured independently; files are not concatenated and no aggregate winner is calculated.

| File | Chars | TS parse | markdown-it parse | OX parse | TS parse path | TS render | markdown-it render | OX render | TS render path | HTML equal? |
|:--|---:|---:|---:|---:|:--|---:|---:|---:|:--|:--|
| docs/architecture.md | 6,564 | 0.0754ms | 0.1243ms | 0.0269ms | general | 0.0898ms | 0.1452ms | 0.0197ms | token-renderer | no |
| docs/development.md | 4,756 | 0.0762ms | 0.1360ms | 0.0264ms | general | 0.0941ms | 0.1593ms | 0.0219ms | token-renderer | no |
| docs/security.md | 1,375 | 0.0230ms | 0.0347ms | 0.0079ms | general | 0.0283ms | 0.0426ms | 0.0071ms | token-renderer | no |

Render rows compare each library's native renderer behavior. A `no` in “HTML equal?” means the row must not be described as equivalent-output work; common differences include heading IDs and renderer-specific attributes/tags.

## Tuned / best-of stock-subset matrix

The matrix below is the specialized `stock-subset` workload. S1–S5 are markdown-it-ts tuning scenarios; external rows use their native output shapes. This section is not the fixed-configuration headline and is not equivalent-output work.

Default API note: normal `md.parse(src)` / `md.render(src)` calls may auto-activate an internal large-input path for very large finite strings only when no plugin has been installed and parser rulers have not been modified. Explicit chunk-stream APIs such as `parseIterable` / `UnboundedBuffer` are advanced tools for sources that already arrive as chunks.
External parser rows use each library's native output shape; this matrix compares throughput, not byte-for-byte output compatibility. `OXJ` adds `JSON.parse` on top of @ox-content/napi's AST JSON string to show the cost of materializing a JavaScript object tree.

| Size (chars) | S1 one | S2 one | S3 one | S4 one | S5 one | M1 one | E1 one | OX1 one | OXJ one | MM1 one | S1 append(par) | S2 append(par) | S3 append(par) | S4 append(par) | S5 append(par) | M1 append(par) | E1 append(par) | OX1 append(par) | OXJ append(par) | MM1 append(par) | S1 append(line) | S2 append(line) | S3 append(line) | S4 append(line) | S5 append(line) | M1 append(line) | E1 append(line) | OX1 append(line) | OXJ append(line) | MM1 append(line) | S1 replace | S2 replace | S3 replace | S4 replace | S5 replace | M1 replace | E1 replace | OX1 replace | OXJ replace | MM1 replace |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 5000 | 0.2039ms | 0.1567ms | 0.1946ms | 0.1889ms | 0.0397ms | 0.1859ms | 0.2539ms | **0.0381ms** | 0.1771ms | 3.7065ms | 0.5958ms | 0.3220ms | 0.2865ms | 0.5692ms | 0.1134ms | 0.5905ms | 0.8066ms | **0.0576ms** | 0.1963ms | 12.28ms | 1.7600ms | 0.4286ms | 0.3649ms | 1.5961ms | 0.5989ms | 1.7470ms | 2.3889ms | **0.0879ms** | 0.2374ms | 35.79ms | 0.2323ms | 0.1762ms | 0.1939ms | 0.1992ms | 0.1880ms | 0.2218ms | 0.2954ms | **0.0377ms** | 0.1759ms | 4.0622ms |
| 20000 | 0.7468ms | 0.6208ms | 0.7462ms | 0.7419ms | **0.1242ms** | 0.7339ms | 0.9919ms | 0.1455ms | 0.6949ms | 17.64ms | 2.6176ms | 1.0202ms | 1.0293ms | 2.5657ms | 0.4195ms | 2.5456ms | 3.3713ms | **0.1818ms** | 0.7444ms | 57.75ms | 7.3903ms | 1.2290ms | 0.9642ms | 7.0446ms | 2.2970ms | 6.8594ms | 9.3391ms | **0.2232ms** | 0.7853ms | 157.49ms | 0.7431ms | 0.6077ms | 0.7734ms | 0.7382ms | 0.6787ms | 0.7385ms | 1.0060ms | **0.1433ms** | 0.6927ms | 17.66ms |
| 50000 | 1.9014ms | 1.5169ms | 1.8714ms | 1.8701ms | **0.3122ms** | 1.8409ms | 2.4856ms | 0.3874ms | 1.7453ms | 44.78ms | 6.6026ms | 2.1616ms | 2.1580ms | 6.6127ms | 1.1349ms | 6.4187ms | 8.6750ms | **0.4309ms** | 1.7770ms | 144.34ms | 17.71ms | 2.2646ms | 2.3857ms | 17.63ms | 3.0367ms | 17.04ms | 23.41ms | **0.4731ms** | 1.8258ms | 395.91ms | 1.8828ms | 1.4741ms | 1.8989ms | 1.8237ms | 1.6895ms | 1.8741ms | 2.4529ms | **0.4020ms** | 1.7273ms | 41.98ms |
| 100000 | 3.9260ms | 3.1021ms | 3.8513ms | 3.8606ms | 0.7739ms | 3.7701ms | 5.1066ms | **0.7449ms** | 3.4650ms | 89.63ms | 13.33ms | 5.1587ms | 4.5302ms | 13.24ms | 2.1485ms | 12.86ms | 17.00ms | **0.8181ms** | 3.5363ms | 303.87ms | 36.24ms | 4.8101ms | 4.4627ms | 36.00ms | 7.8020ms | 34.92ms | 47.19ms | **0.8969ms** | 3.6543ms | 842.93ms | 3.9553ms | 2.9490ms | 3.8409ms | 7.9871ms | 3.8575ms | 3.6636ms | 4.9076ms | **0.7422ms** | 3.4676ms | 93.33ms |
| 200000 | 8.1019ms | 6.6686ms | 8.2544ms | 8.3298ms | 1.8736ms | 8.5126ms | 11.19ms | **1.4602ms** | 6.9134ms | 178.21ms | 27.04ms | 10.93ms | 10.17ms | 26.95ms | 5.3313ms | 27.27ms | 35.65ms | **1.7064ms** | 7.0887ms | 615.78ms | 75.43ms | 10.22ms | 10.44ms | 72.22ms | 13.20ms | 70.11ms | 96.14ms | **1.7175ms** | 7.0663ms | 1695.43ms | 8.1010ms | 7.0628ms | 8.1756ms | 7.8115ms | 9.0116ms | 7.7448ms | 10.45ms | **1.4833ms** | 6.8221ms | 198.89ms |
| 500000 | 24.15ms | 21.71ms | 23.54ms | 23.53ms | 6.2663ms | 23.53ms | 29.98ms | **3.7689ms** | 17.17ms | - | 67.93ms | 39.34ms | 29.35ms | 67.64ms | 14.39ms | 74.96ms | 104.36ms | **4.3556ms** | 18.16ms | - | 192.34ms | 29.62ms | 30.24ms | 191.13ms | 60.25ms | 212.04ms | 259.77ms | **4.6964ms** | 18.04ms | - | 21.80ms | 19.68ms | 20.93ms | 25.48ms | 26.95ms | 20.62ms | 32.16ms | **3.7374ms** | 16.94ms | - |
| 1000000 | 55.07ms | 52.87ms | 48.55ms | 50.75ms | 15.14ms | 62.74ms | 65.42ms | **7.4066ms** | 33.92ms | - | 148.24ms | 77.06ms | 75.60ms | 151.01ms | 35.93ms | 157.98ms | 237.33ms | **8.6241ms** | 37.37ms | - | 439.55ms | 60.01ms | 60.99ms | 423.73ms | 110.70ms | 449.87ms | 555.51ms | **8.8687ms** | 37.36ms | - | 51.71ms | 49.72ms | 48.46ms | 52.03ms | 63.32ms | 53.77ms | 66.05ms | **7.4043ms** | 35.19ms | - |

Best markdown-it-ts configuration (one-shot) per size:
- 5000: S5 0.0397ms (stream OFF, chunk OFF)
- 20000: S5 0.1242ms (stream OFF, chunk OFF)
- 50000: S5 0.3122ms (stream OFF, chunk OFF)
- 100000: S5 0.7739ms (stream OFF, chunk OFF)
- 200000: S5 1.8736ms (stream OFF, chunk OFF)
- 500000: S5 6.2663ms (stream OFF, chunk OFF)
- 1000000: S5 15.14ms (stream OFF, chunk OFF)

Best markdown-it-ts configuration (append workload) per size:
- 5000: S5 0.1134ms (stream OFF, chunk OFF)
- 20000: S5 0.4195ms (stream OFF, chunk OFF)
- 50000: S5 1.1349ms (stream OFF, chunk OFF)
- 100000: S5 2.1485ms (stream OFF, chunk OFF)
- 200000: S5 5.3313ms (stream OFF, chunk OFF)
- 500000: S5 14.39ms (stream OFF, chunk OFF)
- 1000000: S5 35.93ms (stream OFF, chunk OFF)

Best markdown-it-ts configuration (line-append workload) per size:
- 5000: S3 0.3649ms (stream ON, cache ON, chunk ON)
- 20000: S3 0.9642ms (stream ON, cache ON, chunk ON)
- 50000: S2 2.2646ms (stream ON, cache ON, chunk OFF)
- 100000: S3 4.4627ms (stream ON, cache ON, chunk ON)
- 200000: S2 10.22ms (stream ON, cache ON, chunk OFF)
- 500000: S2 29.62ms (stream ON, cache ON, chunk OFF)
- 1000000: S2 60.01ms (stream ON, cache ON, chunk OFF)

Best markdown-it-ts configuration (replace-paragraph workload) per size:
- 5000: S2 0.1762ms (stream ON, cache ON, chunk OFF)
- 20000: S2 0.6077ms (stream ON, cache ON, chunk OFF)
- 50000: S2 1.4741ms (stream ON, cache ON, chunk OFF)
- 100000: S2 2.9490ms (stream ON, cache ON, chunk OFF)
- 200000: S2 7.0628ms (stream ON, cache ON, chunk OFF)
- 500000: S2 19.68ms (stream ON, cache ON, chunk OFF)
- 1000000: S3 48.46ms (stream ON, cache ON, chunk ON)

markdown-it-ts tuning recommendations (by majority across sizes):
- One-shot: S5(7)
- Append-heavy: S5(7)

Notes: S2/S3 appendHits should equal 5 when append fast-path triggers (shared env).
Large-size rows may show `-` for especially heavy parse-only or render-only baselines (currently remark/micromark above 200k) so `perf:all` stays practical.

## Specialized stock-subset render API throughput (markdown → HTML)

This measures end-to-end native render API throughput on the specialized stock-subset corpus. Lower is better. The generated HTML is not equivalent across all libraries; see the output comparison above.
It is intentionally a full render-API benchmark (`parse + render`), not a renderer-only hot-path benchmark.

| Size (chars) | markdown-it-ts.render | markdown-it-ts.renderAsync | markdown-it.render | @ox-content/napi | micromark | remark+rehype | markdown-exit |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 5000 | 0.0228ms | 0.0195ms | 0.2293ms | 0.0341ms | 3.9264ms | 4.7799ms | 0.3056ms |
| 20000 | 0.0736ms | 0.0755ms | 0.9139ms | 0.1338ms | 18.50ms | 22.84ms | 1.1865ms |
| 50000 | 0.1803ms | 0.1811ms | 2.3106ms | 0.3270ms | 52.54ms | 69.85ms | 3.0597ms |
| 100000 | 0.3627ms | 0.3594ms | 4.9850ms | 0.6786ms | 111.62ms | 165.15ms | 6.1802ms |
| 200000 | 0.7114ms | 0.7166ms | 11.55ms | 1.3579ms | 234.38ms | 503.26ms | 14.06ms |
| 500000 | 2.5187ms | 2.4495ms | 33.66ms | 3.3647ms | - | - | 41.34ms |
| 1000000 | 4.9457ms | 5.0383ms | 71.01ms | 6.6600ms | - | - | 84.91ms |

Render vs markdown-it:
- 5,000 chars: 0.0228ms vs 0.2293ms → 10.07× faster
- 20,000 chars: 0.0736ms vs 0.9139ms → 12.41× faster
- 50,000 chars: 0.1803ms vs 2.3106ms → 12.82× faster
- 100,000 chars: 0.3627ms vs 4.9850ms → 13.74× faster
- 200,000 chars: 0.7114ms vs 11.55ms → 16.24× faster
- 500,000 chars: 2.5187ms vs 33.66ms → 13.37× faster
- 1,000,000 chars: 4.9457ms vs 71.01ms → 14.36× faster

Render vs @ox-content/napi:
- 5,000 chars: 0.0228ms vs 0.0341ms → 1.5× faster, 33.1% less time
- 20,000 chars: 0.0736ms vs 0.1338ms → 1.82× faster, 45% less time
- 50,000 chars: 0.1803ms vs 0.3270ms → 1.81× faster, 44.9% less time
- 100,000 chars: 0.3627ms vs 0.6786ms → 1.87× faster, 46.5% less time
- 200,000 chars: 0.7114ms vs 1.3579ms → 1.91× faster, 47.6% less time
- 500,000 chars: 2.5187ms vs 3.3647ms → 1.34× faster, 25.1% less time
- 1,000,000 chars: 4.9457ms vs 6.6600ms → 1.35× faster, 25.7% less time

RenderAsync vs @ox-content/napi:
- 5,000 chars: 0.0195ms vs 0.0341ms → 1.75× faster, 42.7% less time
- 20,000 chars: 0.0755ms vs 0.1338ms → 1.77× faster, 43.6% less time
- 50,000 chars: 0.1811ms vs 0.3270ms → 1.81× faster, 44.6% less time
- 100,000 chars: 0.3594ms vs 0.6786ms → 1.89× faster, 47% less time
- 200,000 chars: 0.7166ms vs 1.3579ms → 1.89× faster, 47.2% less time
- 500,000 chars: 2.4495ms vs 3.3647ms → 1.37× faster, 27.2% less time
- 1,000,000 chars: 5.0383ms vs 6.6600ms → 1.32× faster, 24.3% less time

Render vs micromark:
- 5,000 chars: 0.0228ms vs 3.9264ms → 172.42× faster
- 20,000 chars: 0.0736ms vs 18.50ms → 251.25× faster
- 50,000 chars: 0.1803ms vs 52.54ms → 291.38× faster
- 100,000 chars: 0.3627ms vs 111.62ms → 307.72× faster
- 200,000 chars: 0.7114ms vs 234.38ms → 329.49× faster

Render vs remark+rehype:
- 5,000 chars: 0.0228ms vs 4.7799ms → 209.90× faster
- 20,000 chars: 0.0736ms vs 22.84ms → 310.19× faster
- 50,000 chars: 0.1803ms vs 69.85ms → 387.39× faster
- 100,000 chars: 0.3627ms vs 165.15ms → 455.28× faster
- 200,000 chars: 0.7114ms vs 503.26ms → 707.46× faster

Render vs markdown-exit:
- 5,000 chars: 0.0228ms vs 0.3056ms → 13.42× faster
- 20,000 chars: 0.0736ms vs 1.1865ms → 16.12× faster
- 50,000 chars: 0.1803ms vs 3.0597ms → 16.97× faster
- 100,000 chars: 0.3627ms vs 6.1802ms → 17.04× faster
- 200,000 chars: 0.7114ms vs 14.06ms → 19.76× faster
- 500,000 chars: 2.5187ms vs 41.34ms → 16.41× faster
- 1,000,000 chars: 4.9457ms vs 84.91ms → 17.17× faster

## Tuned / best-of markdown-it-ts vs markdown-it (stock subset)

| Size (chars) | TS best one | Baseline one | One comparison | TS best append | Baseline append | Append comparison | TS scenario (one/append) |
|---:|---:|---:|:--|---:|---:|:--|:--|
| 5000 | 0.0397ms | 0.1859ms | 4.68× faster, 78.7% less time | 0.1134ms | 0.5905ms | 5.21× faster, 80.8% less time | S5/S5 |
| 20000 | 0.1242ms | 0.7339ms | 5.91× faster, 83.1% less time | 0.4195ms | 2.5456ms | 6.07× faster, 83.5% less time | S5/S5 |
| 50000 | 0.3122ms | 1.8409ms | 5.9× faster, 83% less time | 1.1349ms | 6.4187ms | 5.66× faster, 82.3% less time | S5/S5 |
| 100000 | 0.7739ms | 3.7701ms | 4.87× faster, 79.5% less time | 2.1485ms | 12.86ms | 5.99× faster, 83.3% less time | S5/S5 |
| 200000 | 1.8736ms | 8.5126ms | 4.54× faster, 78% less time | 5.3313ms | 27.27ms | 5.11× faster, 80.4% less time | S5/S5 |
| 500000 | 6.2663ms | 23.53ms | 3.75× faster, 73.4% less time | 14.39ms | 74.96ms | 5.21× faster, 80.8% less time | S5/S5 |
| 1000000 | 15.14ms | 62.74ms | 4.15× faster, 75.9% less time | 35.93ms | 157.98ms | 4.4× faster, 77.3% less time | S5/S5 |

- Comparison columns are written from markdown-it-ts against the markdown-it baseline.
- `faster / less time` is better; if a future run regresses, the wording will flip to `slower / more time`.

## Tuned / best-of markdown-it-ts vs @ox-content/napi (stock subset)

Note: the @ox-content/napi parse-only API returns an AST JSON string; these parse-only rows do not include a follow-up `JSON.parse` into JavaScript objects.

| Size (chars) | TS best one | @ox-content/napi one | One comparison | TS best append | @ox-content/napi append | Append comparison | TS scenario (one/append) |
|---:|---:|---:|:--|---:|---:|:--|:--|
| 5000 | 0.0397ms | 0.0381ms | 1.04× slower, 4.2% more time | 0.1134ms | 0.0576ms | 1.97× slower, 96.7% more time | S5/S5 |
| 20000 | 0.1242ms | 0.1455ms | 1.17× faster, 14.7% less time | 0.4195ms | 0.1818ms | 2.31× slower, 130.7% more time | S5/S5 |
| 50000 | 0.3122ms | 0.3874ms | 1.24× faster, 19.4% less time | 1.1349ms | 0.4309ms | 2.63× slower, 163.4% more time | S5/S5 |
| 100000 | 0.7739ms | 0.7449ms | 1.04× slower, 3.9% more time | 2.1485ms | 0.8181ms | 2.63× slower, 162.6% more time | S5/S5 |
| 200000 | 1.8736ms | 1.4602ms | 1.28× slower, 28.3% more time | 5.3313ms | 1.7064ms | 3.12× slower, 212.4% more time | S5/S5 |
| 500000 | 6.2663ms | 3.7689ms | 1.66× slower, 66.3% more time | 14.39ms | 4.3556ms | 3.3× slower, 230.5% more time | S5/S5 |
| 1000000 | 15.14ms | 7.4066ms | 2.04× slower, 104.3% more time | 35.93ms | 8.6241ms | 4.17× slower, 316.6% more time | S5/S5 |

- Append comparison uses markdown-it-ts stream append fast paths against @ox-content/napi incremental parser appends.

If the @ox-content/napi AST JSON string is parsed into JavaScript objects immediately after parsing:

| Size (chars) | TS best one | @ox-content/napi parse + JSON.parse | One comparison |
|---:|---:|---:|:--|
| 5000 | 0.0397ms | 0.1771ms | 4.46× faster, 77.6% less time |
| 20000 | 0.1242ms | 0.6949ms | 5.6× faster, 82.1% less time |
| 50000 | 0.3122ms | 1.7453ms | 5.59× faster, 82.1% less time |
| 100000 | 0.7739ms | 3.4650ms | 4.48× faster, 77.7% less time |
| 200000 | 1.8736ms | 6.9134ms | 3.69× faster, 72.9% less time |
| 500000 | 6.2663ms | 17.17ms | 2.74× faster, 63.5% less time |
| 1000000 | 15.14ms | 33.92ms | 2.24× faster, 55.4% less time |

## Equivalent-output stock-subset AST JSON

This is not the default markdown-it-compatible `Token[]` API. Before timing, the benchmark asserts byte-for-byte identical mdast JSON output with @ox-content/napi for every measured size. It only covers the specialized stock subset.

| Size (chars) | markdown-it-ts stock AST JSON | @ox-content/napi parse | TS vs ox | @ox-content/napi parse + JSON.parse |
|---:|---:|---:|:--|---:|
| 5000 | 0.0267ms | 0.0378ms | 1.42× faster, 29.4% less time | 0.1807ms |
| 20000 | 0.0930ms | 0.1472ms | 1.58× faster, 36.8% less time | 0.7170ms |
| 50000 | 0.2241ms | 0.4060ms | 1.81× faster, 44.8% less time | 1.7942ms |
| 100000 | 0.4488ms | 0.7760ms | 1.73× faster, 42.2% less time | 3.5576ms |
| 200000 | 0.9626ms | 1.9216ms | 2× faster, 49.9% less time | 7.1026ms |
| 500000 | 2.1739ms | 3.7538ms | 1.73× faster, 42.1% less time | 17.67ms |
| 1000000 | 4.9562ms | 7.4457ms | 1.5× faster, 33.4% less time | 34.75ms |


### Diagnostic: Chunk Info (if chunked)

| Size (chars) | S1 one chunks | S3 one chunks | S4 one chunks | S1 append last | S3 append last | S4 append last |
|---:|---:|---:|---:|---:|---:|---:|
| 5000 | 4 | 4 | 4 | 4 | 4 | 4 |
| 20000 | 8 | 8 | 8 | 8 | 8 | 8 |
| 50000 | 8 | 8 | 8 | 8 | 8 | 8 |
| 100000 | 8 | 8 | 8 | 8 | 8 | 8 |
| 200000 | 8 | 8 | 8 | 8 | 8 | 8 |
| 500000 | 8 | 8 | 8 | 8 | 8 | 8 |
| 1000000 | 16 | 16 | 16 | 16 | 16 | 16 |

## Cold vs Hot (one-shot)

Cold-start parses instantiate a new parser and run once with no warmup. Hot parses use a fresh instance with warmup plus averaged runs across markdown-it-ts and external baselines.

#### 5,000 chars

| Impl | Cold | Hot |
|:--|---:|---:|
| @ox-content/napi (parse + JSON.parse) | 0.2279ms | 0.1946ms |
| @ox-content/napi (parse only) | 0.0524ms | 0.0374ms |
| markdown-exit | 0.7000ms | 0.6611ms |
| markdown-it (baseline) | 0.2160ms | 0.1804ms |
| markdown-it-ts (stream+chunk) | 0.2328ms | 0.1912ms |
| micromark (parse only) | 3.6689ms | 3.7033ms |
| remark (parse only) | 4.4825ms | 4.3811ms |

#### 20,000 chars

| Impl | Cold | Hot |
|:--|---:|---:|
| @ox-content/napi (parse + JSON.parse) | 0.6869ms | 0.7162ms |
| @ox-content/napi (parse only) | 0.1450ms | 0.1506ms |
| markdown-exit | 1.1619ms | 1.1833ms |
| markdown-it (baseline) | 0.7980ms | 0.7167ms |
| markdown-it-ts (stream+chunk) | 0.8368ms | 0.7767ms |
| micromark (parse only) | 14.80ms | 15.93ms |
| remark (parse only) | 18.67ms | 19.36ms |

#### 50,000 chars

| Impl | Cold | Hot |
|:--|---:|---:|
| @ox-content/napi (parse + JSON.parse) | 1.7808ms | 1.7572ms |
| @ox-content/napi (parse only) | 0.3977ms | 0.3993ms |
| markdown-exit | 2.4565ms | 2.5744ms |
| markdown-it (baseline) | 1.8101ms | 1.8876ms |
| markdown-it-ts (stream+chunk) | 1.9247ms | 1.9869ms |
| micromark (parse only) | 41.76ms | 45.12ms |
| remark (parse only) | 64.30ms | 63.53ms |

#### 100,000 chars

| Impl | Cold | Hot |
|:--|---:|---:|
| @ox-content/napi (parse + JSON.parse) | 3.5138ms | 3.5212ms |
| @ox-content/napi (parse only) | 0.8278ms | 0.7665ms |
| markdown-exit | 6.3383ms | 5.0663ms |
| markdown-it (baseline) | 3.5637ms | 3.8190ms |
| markdown-it-ts (stream+chunk) | 3.7316ms | 3.9540ms |
| micromark (parse only) | 90.48ms | 92.72ms |
| remark (parse only) | 147.98ms | 144.66ms |
