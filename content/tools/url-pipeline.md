---
type: tool
title: "gau, qsreplace, gf, kxss, uro and dnsx"
category: Recon
io: "Domain in, filtered parameterized URLs out"
status: Installed
checked: 2026-12-09
date: 2026-12-09
summary: "Small pipe-friendly tools that turn a pile of archived URLs into a short list of parameters worth testing. gau collects, uro dedupes, gf filters by pattern, qsreplace swaps values, kxss checks reflection."
limitation: "Passive tools can still send requests when they check reflection. kxss goes through the same scope and rate rules as everything else."
tags: recon, urls, pipe, gf patterns
---

## What each one does
- `gau` pulls known URLs for a domain from archives, so it is passive.
- `uro` removes URLs that are the same endpoint with different values.
- `gf` matches the rest against pattern files for things like XSS, IDOR and redirects. The patterns are in the `.gf` folder on the VM.
- `qsreplace` swaps every parameter value for a canary, so I can send the same probe to each one.
- `kxss` checks which parameters reflect characters back.
- `dnsx` resolves names and can filter out wildcard DNS, which would otherwise make every guess look real.

## Why this chain
A target can have thousands of archived URLs. Testing them all is slow and noisy. Passing them through these filters leaves a short list of parameters that look like candidates, and the hunting starts from that list.

The steps that send requests (`qsreplace` output going to `kxss`) count as probing, so the program has to allow it.
