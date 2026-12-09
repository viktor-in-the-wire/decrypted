---
type: post
title: "Small mistakes on the VM that cost me real time"
category: Tooling
date: 2026-12-09
summary: "pkill that killed my own session twice, curl without a timeout, a wrong guess about speed, and a tool that was the wrong httpx. None of it is clever, all of it is now written down."
---

I keep a learnings file on the VM for things that went wrong. These are the ones from the first week of the setup.

## pkill killed my own connection
I wanted to stop a running script with `pkill -f name`. The `-f` flag matches the whole command line, and my own SSH command contained the name, so it matched my session and killed it. It happened twice before I fixed it.

The rule now is to find the process id in one command and kill that id in another. If I do have to match by pattern, I put brackets in it, like `[n]ame`, so the command does not match itself.

## curl without a timeout
My first check for the tags hung. `curl` had no timeout, the VM's internet was not up yet after boot, and the command just sat there. Now every request has `-m 15` or similar, and before real work I check that the VM can reach the internet with a short test.

The internet being down after boot is its own thing. The network can lag after a start, so waiting a bit is normal. Changing firewall settings is not something Claude may do without asking me.

## A wrong guess about speed
I questioned the speed of the tag enumeration. Claude's estimate had assumed about 3 requests per second, and the real rate was about 1.2, so the time it gave me was off by a lot. It admitted that and gave a corrected time. I am glad it did, because I plan around those numbers.

## The wrong httpx
On the VM `httpx` is a Python HTTP client. The recon tool is `httpx-toolkit`. See [the tools page entry](#/entry/httpx-toolkit).

## Quoting in heredocs
Putting a multi-line file into a command with a heredoc and nested quotes broke. Writing the file on my machine and copying it with `scp` is boring and it works every time.

## What I take from it
None of these were hard problems. They cost time because I did not write them down the first time. That is why the setup has a session retro step that appends lessons to one file, and why the hunter reads that file at the start.
