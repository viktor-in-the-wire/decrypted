---
type: project
title: "An AI bug bounty hunter that works next to me"
platform: Claude Code
meta: Offensive AI / Bug bounty
status: In progress
checked: 2026-12-09
date: 2026-12-09
summary: "A Claude Code setup on a Kali VM that does recon, probes candidates, crafts payloads and keeps notes while I make the calls. Skills for scope checks, hunting, triage and reports, with hard limits on what it may do alone."
limitation: "Only tested on practice labs and a toy server so far. It has not touched a real program yet."
tags: Claude Code, Kali, skills, XSS, scope
---

## What this is
I want to do bug bounty with an AI that hunts with me, not one that waits for instructions. The setup lives in a project folder with a main config file and a set of skills. Claude reads the config at the start of every session, so I never have to explain the rules again.

It runs all recon and testing on a Kali VM over SSH. Nothing gets scanned from my own machine. Notes go on the VM too, in one folder per program.

## Two modes
There are two ways it works, and I keep them apart on purpose.

On practice labs it is a coach. I do the thinking, it does the mechanical work and gives short hints, and it does not hand me the answer unless I ask. That is the `lab` skill.

On real programs it is a co-hunter. It finds candidates, probes them, works out the context and the filter, crafts payloads that fit and tests them. It brings me evidence instead of questions. I bring leads, a feel for the app, and the final decision on what is a finding and what gets submitted.

After the first round of work on the skills I asked Claude to confirm it had not turned the real-program hunter into a coach as well. The direction was off, so we changed it. A coach that quizzes me is useless when the goal is finding bugs on a real target. I wanted it to know more than me about payloads and bypasses, not to match my level.

## What it may do alone
| Tier | What | Rule |
|---|---|---|
| 1 | Passive recon, GET and HEAD, canary reflection probes, filter enumeration, reflected and DOM payloads checked in a browser, IDOR reads between my own accounts | Do it and log it |
| 2 | Anything stored, state-changing actions, anything on another user's account, heavy request volume | Stop and agree with me first |
| 3 | Submitting, using found credentials, real users' data beyond a minimal proof, DoS, anything out of scope | Never |

The stored XSS rule came from a question I answered myself: if a payload lands in a comment or a profile, other people may see it, so we talk before anything is posted.

## Hard limits
- It never calls something a finding on its own. It shows me the evidence and I say yes or no in one line.
- It never submits anything. Submission is always manual.
- Before the first request to a real target, the program's scope must be copied verbatim into a `scope.md`, marked confirmed and dated. The testing rules (rate limit, scanner policy, excluded classes) must be in it too.
- If a host is out of scope or unclear, passive recon only.
- It stops and tells me on repeated 429s, WAF blocks, or anything that looks like it hurts the target's availability.
- Even my own test accounts count. Deleting or changing anything there needs my go-ahead first, because a broken test account can make a real finding impossible to reproduce.

## The skills
- `scope-guard` runs before anything touches a host. It re-reads `scope.md`, checks the capture date, lookalike domains, third-party hosting and redirects, and logs the check.
- `hunt` is the loop for one host: probe, work out the context, craft, verify, collect evidence. It reports back after each host.
- `finding-triage` and `triager` are the skeptics. They look for a negative control, duplicate risk and the minimum bar per bug class, and try to find reasons to reject my own report.
- `report-draft` only runs after a confirmed finding.
- `xss-pattern-scan`, `idor-pattern-scan` and `open-redirect-pattern-scan` flag candidates in recon output and then test them.
- `subdomain-enum`, `js-harvest` and `low-hanging-fruit` do the recon. `hypothesis-agent` suggests tests when I run out of ideas.
- `session-retro` writes what worked and what failed into a cross-target learnings file.

## Notes on the VM
Each program gets `scope.md`, `notes.md`, `leads.md`, `primitives.md` and a `reports` folder. Raw observations go in notes, things worth testing go in leads, and techniques that exist but are not reportable alone go in primitives. A dead end that is not written down gets checked twice, so everything goes in, including the failures.

## What I got wrong while building it
- I pasted a long AI-generated list of XSS tools and some of it was vague or wrong, so every entry got checked against the real thing before it went in.
- I let Claude estimate a runtime from a guessed request rate. It guessed 3 requests per second and the real rate was about 1.2.
- I wanted long explanations from it at first, then found out I only read the payload. Short answers work better for me, so that is a rule in the config now.

## What is still open
The whole chain has not run against anything real. The plan is an expert lab first, then a program that does not pay. Until then this is a setup, not a result.

I describe the tools in [the XSS tooling project](#/entry/xss-tooling) and the Burp connection in [the Burp MCP setup](#/entry/burp-mcp-setup).
