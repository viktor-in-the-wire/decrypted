---
type: archive
title: "Toolbox build record: versions, paths and hashes"
category: Records
date: 2026-12-09
files: "versions table, burp-mcp-all.jar, mcp-proxy-all.jar"
summary: "What is installed on the Kali VM, which version, and the hashes of the Burp MCP files, so I can tell later if something changed."
---

## Versions on the VM
| Item | Version |
|---|---|
| dalfox | 3.3.0 |
| nuclei | 3.8.0 |
| katana | 1.8.0 |
| Burp Suite Community | 2026.3.2 |
| Burp MCP extension | 1.4.0, commit `2910340` |
| Java | 25 default, 21 for the build |
| Browser for verification | system `chromium` through Playwright |

## Burp MCP files
The extension JAR sits in a shared folder so my desktop user and Claude's user can both read it.

| File | SHA-256 |
|---|---|
| `/opt/burp-mcp/burp-mcp-all.jar` | `6da5e58433fe5ef423011153426728ac3c65cd6150f8179b419933581617fcf1` |
| Embedded `mcp-proxy-all.jar` (shipped in the repo) | `b6e12ccf8bc3afcdf8b891cd23c29315915ade985126a07fe22a875e9cd3c09e` |

The embedded proxy file is a prebuilt binary. I do not use it, because Claude Code connects over HTTP, but I recorded its hash.

## Build command
```bash | shell
./gradlew embedProxyJar
```
Build time was 9 minutes 36 seconds on the VM, with Java 21 from the distro packages. Output: `build/libs/burp-mcp-all.jar`, about 31 MB.

## Endpoints
- MCP over HTTP: `http://127.0.0.1:9876/mcp`
- Burp proxy listener: `127.0.0.1:8080`

Both are bound to loopback only. The host reaches the MCP port through an SSH tunnel.

## Autostart
A desktop autostart entry starts Burp 15 seconds after login. It lives in the desktop user's autostart folder and can be removed by deleting that one file.

Setup story: [Burp MCP project](#/entry/burp-mcp-setup).
