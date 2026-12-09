---
type: post
title: "Windows Defender decided my SSH commands were malware"
category: Tooling
date: 2026-12-09
summary: "Claude's SSH one-liners kept dying with permission errors. The cause was a Defender heuristic called ReconShell, and the fix was boring: shorter commands and script files."
---

## What happened
Claude kept running commands on the VM over SSH, and some of them failed with `EPERM` or "Permission denied". The same commands had worked an hour earlier. Nothing on the VM had changed.

I asked why, and the answer was on my own machine. Windows Defender was blocking them. `Get-MpThreatDetection` listed a detection named `Trojan:Linux/ReconShell.A`.

## Why it triggers
My guess, and it is only a guess, is that the heuristic looks at the command text. A single long line that runs SSH and then asks the remote side for system information looks like what a recon shell does. That is also what a bug bounty hunter does, so I understand the confusion.

I did not turn Defender off or add exclusions. I would rather keep the protection and change how the commands are written.

## What fixed it
- Keep SSH commands short and plain, one job per command.
- When something has to be longer, write it to a script file, copy it over with `scp`, and run the file.
- When it is still blocked, I run the command myself with the `!` prefix in Claude Code, so the output lands in the session.

## A second thing the `!` prefix taught me
When I ran my first command through `!` it failed because the key path had backslashes. The `!` prefix uses Git Bash, and Git Bash eats backslashes. Forward slashes in the path fixed it:

```bash | shell
ssh -i C:/path/to/key user@vm "echo ok"
```

## What I take from it
A security tool can flag my work for the same reason it would flag an attacker, and that is its job. It is better to change my commands than to switch the tool off. I also wrote the rule into the project commands, so the next session starts with it.
