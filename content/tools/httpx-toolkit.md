---
type: tool
title: "httpx-toolkit"
category: Recon
io: "Hostnames in, live hosts with status and title out"
status: Installed
checked: 2026-12-09
date: 2026-12-09
summary: "ProjectDiscovery's httpx for the live-host check after subdomain enumeration. On Kali the binary is called httpx-toolkit."
limitation: "Plain httpx on the VM is a different program, a Python HTTP client. Running the wrong one gives confusing errors."
tags: recon, live hosts, gotcha
---

## The gotcha
On this VM `httpx` is the Python client library's command line, not the recon tool. The recon tool is installed as `httpx-toolkit`. I only noticed because the flags I used did not exist.

All the skills in the project now use `httpx-toolkit`. A wrong tool name would have made every recon run fail the same way, so that was worth fixing everywhere at once.

## Where it sits in the flow
Subdomain enumeration from several sources, then a wildcard DNS check, then `httpx-toolkit` to find which of the names answer. The live list goes to the crawler and to the JavaScript harvest.
