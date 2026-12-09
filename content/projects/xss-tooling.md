---
type: project
title: "XSS tooling on the VM: a probe, a browser verifier and a test server"
platform: Python / Playwright
meta: Offensive AI / XSS
status: Live
checked: 2026-12-09
date: 2026-12-09
summary: "Two small Python scripts and a toy target. The probe finds where a parameter reflects and which characters survive. The verifier loads a URL in headless Chromium and only reports if a dialog actually fires."
limitation: "Tested against my own toy server and a lab that expired halfway through. Never run on a real program yet."
tags: xss, python, playwright, chromium, dalfox
---

## Why I built these
Reading a response and guessing whether a payload runs is how false positives happen. I wanted two checks that do not depend on my eyes: one that maps what a parameter does with my input, and one that proves JavaScript ran in a real browser.

## xss_probe.py
It sends a canary string in a GET parameter and checks where it comes back in the response. Then it tests the special characters one by one and records what the server does to each. The output is a map of the parameter, so I can pick a payload for that exact context instead of spraying a list.

It sends plain GET requests, one at a time, so it stays inside the Tier 1 rules.

## xss_verify.py
It opens a URL in headless Chromium (the system `chromium` through Playwright) and listens for dialogs. If `alert`, `confirm` or `prompt` fires, it reports the type, the message and the origin. If nothing fires, it reports nothing. There is a `--click` flag for payloads that need a click, like the href lab.

The first version froze. I called `page.evaluate` inside the dialog handler, and the page is blocked while a dialog is open, so the call waited forever. The handler now only reads `page.url`, which does not need the page to answer:

```python | python
def on_dialog(d):
    # Never call page.evaluate here: the page is blocked while the dialog is open.
    u = _up(page.url)
    dialogs.append({"type": d.type, "message": d.message, "origin": f"{u.scheme}://{u.netloc}"})
    d.accept()
```

I also run it under `timeout 40` so a stuck page cannot hang the session.

## testserver.py
A toy target on `127.0.0.1:8099` with three routes: `/body` reflects into HTML, `/js` reflects into a JavaScript string, and `/filtered` blocks some tags. When the real lab instance expired (504), this is what I used to test the probe, the verifier and dalfox.

## dalfox v3
dalfox is installed on the VM, version 3.3.0. It is a Rust rewrite and the syntax changed, so `dalfox version` is not a command any more. It treats `version` as a target. A scan is `dalfox scan URL`. The flags I care about are `--workers`, `--delay` and `--rate-limit`. The ones for blind payloads, stored XSS and remote payload files are Tier 2, so they need my go-ahead first.

## What I would do differently
Write the toy server first next time. I tested on a live lab, the instance expired, and I had no target left to test the tools on.

The order I follow now: probe the parameter, enumerate the filter, craft a payload, verify it in the browser, and only then run dalfox as a second opinion. The installed tools are on [the tools page](#/tools), and the rules around them are in [the hunter project](#/entry/ai-bug-bounty-hunter).
