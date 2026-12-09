---
type: tool
title: "Burp Suite Community with the MCP extension"
category: Proxy
io: "Browser or Claude in, requests and history out"
status: In progress
checked: 2026-12-09
date: 2026-12-09
summary: "Burp 2026.3.2 inside the Kali VM, with PortSwigger's MCP extension so Claude can send single requests and read history. Approval prompts stay on."
limitation: "Community has no scanner and no saved projects. The MCP link is connected, but I have not sent a real request through it yet."
tags: burp, mcp, proxy, repeater
---

## What it is for
Burp is where I read requests and replay them. With the MCP extension, Claude can send a single request through it and read the history, which saves me copying between windows.

## Guardrails
The config-editing tools are off and every request and history read asks me for approval. Only test accounts and program traffic go through it, and Claude only uses it Repeater style. Community has no scanner and a throttled Intruder, and I do not plan to use Intruder anyway.

The setup, the build and the permission problem I ran into are written up in [the Burp MCP project](#/entry/burp-mcp-setup).
