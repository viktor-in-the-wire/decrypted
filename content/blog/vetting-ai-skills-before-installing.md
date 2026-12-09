---
type: post
title: "I read three AI skill bundles before installing any of them"
category: Offensive AI
date: 2026-12-09
summary: "Claude-BugHunter and two similar bundles looked useful. I cloned them read-only and went through the code first. None got installed, but two reference documents did get copied out."
---

## Why I did not just install them
I found Claude-BugHunter and a couple of similar bundles of skills for bug bounty work. They looked like exactly what I want. I asked Claude to check them, and also whether XSStrike is worth it at this point.

The thing I learned is that a skill is not a document. Skills can load automatically when a topic comes up, so a bundle with many of them changes how Claude behaves in every session. Hooks and MCP servers inside a bundle run code on my machine. Installing the whole bundle gives all of that at once.

## What I did
- Cloned each repo into a read-only folder on the VM.
- Read the skills, the hooks and the scripts. Claude helped with the long files, but the decision to install is mine.
- Did not run anything from them.

I wrote the verdict for each one into a vetting file on the VM, so I do not have to redo the work next month.

## What I took
Two of the reference documents on XSS and DOM XSS were useful as plain reading. They are licensed CC BY 4.0, so I copied them unmodified with the license header into a references folder. They do not load automatically, and my own skill points to them when it needs them.

Everything else stayed uninstalled. I already have my own skills for scope, triage and reporting, and I trust them more because I know exactly what they say.

## XSStrike
I asked if it is worth it. It is not installed yet. dalfox covers the same ground with a scanner I already installed, and I do not want another tool before the first one has been used on a real target. I can add it later.

## What I check now for anything third party
1. Does it load automatically, run code, or open a network connection?
2. Can I read all of it in an evening?
3. Can I take only the part I need?

If the answers are bad, it does not go in.
