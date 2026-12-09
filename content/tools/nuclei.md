---
type: tool
title: "nuclei"
category: Scanner
io: "Host list and templates in, matches out"
status: Installed
checked: 2026-12-09
date: 2026-12-09
summary: "Template-based scanner from ProjectDiscovery, version 3.8.0. Good for known exposures and misconfigurations once the program allows automated scanning."
limitation: "Not run against anything yet. It only runs on scope-confirmed hosts where the policy allows scanners, at a rate limit I pick."
tags: scanner, templates, projectdiscovery
---

## What it is for
Nuclei runs community templates against a list of hosts and reports what matches. That makes it useful for the quick low-hanging-fruit pass: exposed files, known misconfigurations, default panels.

## How I keep it under control
- It is on the VM, never on my own machine.
- It only runs after `scope-guard` has checked the host, and only if the program's rules allow automated scanning. If they do not, I do not run it.
- I pick the templates. I do not point the whole template set at a target.
- A match is a lead, not a finding. Misconfigurations are often false positives, so each one gets checked by hand first.

## Status
Installed and working. Not yet used on a real target.
