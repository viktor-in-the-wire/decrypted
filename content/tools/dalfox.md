---
type: tool
title: "dalfox"
category: XSS
io: "URL list in, XSS candidates out"
status: Installed
checked: 2026-12-09
date: 2026-12-09
summary: "Open-source XSS scanner that works well after a crawler on a list of parameterized URLs. Version 3.3.0 on the VM, a Rust rewrite with different syntax from v2."
limitation: "Second opinion only. I probe and craft by hand first. The blind, stored and remote payload flags need my go-ahead."
tags: xss, scanner, rust, v3
---

## What I use it for
After I have mapped a parameter by hand, I run dalfox on it as a second opinion. It catches contexts I did not think of and it is good at encoding tricks. It is also pipeable, so it fits at the end of a crawl.

## Syntax in v3
A scan is `dalfox scan URL`. The old v2 habit of `dalfox url ...` does not work, and neither does `dalfox version`, which treats the word as a target and tries to scan it. I found that out by running it.

The flags I use for staying polite are `--workers`, `--delay` and `--rate-limit`, and `--out-of-scope` to keep it away from hosts that are not mine to test.

## Limits I set on it
Scanning rules differ per program, so I read the policy first. Blind XSS, stored XSS and remote payload file flags send content that other people may see or that calls out to another server. Those are Tier 2 in my setup, so they need my approval each time.

It has only run against my own toy server so far, not a real program. The workflow around it is in [the XSS tooling project](#/entry/xss-tooling).
