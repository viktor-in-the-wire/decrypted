---
type: tool
title: "katana"
category: Recon
io: "Live host in, URLs and parameters out"
status: Installed
checked: 2026-12-09
date: 2026-12-09
summary: "Crawler from ProjectDiscovery, version 1.8.0. Finds endpoints and parameters on live hosts, which then feed the pattern-scan skills."
limitation: "A crawl is a lot of requests. It needs a rate limit and a scope check first, and it has not been run on a real program yet."
tags: crawler, endpoints, parameters
---

## What it is for
Katana crawls a live host and lists the URLs and parameters it finds. That list is what the XSS, IDOR and open redirect scans work from. It can also parse JavaScript files, which is where hidden routes often show up.

## Rules
It sends many requests, so it is not a Tier 1 action by default. I check the program's rate limit in `scope.md` first and set the crawl speed to match it. If the policy says no automation, I do not crawl.
