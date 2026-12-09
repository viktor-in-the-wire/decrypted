---
type: lab
title: "PortSwigger XSS labs"
platform: PortSwigger Web Security Academy
status: In progress
date: 2026-12-09
summary: "Working through the cross-site scripting labs one context at a time. Five solved so far, each with a writeup. The goal is to recognise the context from the page source before I pick a payload."
evidence: "5 solved, expert labs next"
---

## Where this track stands
I am doing the XSS labs in order of context, not in order of difficulty. HTML body, JavaScript string, attribute, and DOM sinks all behave differently, and I want to know which one I am in before I write a payload.

Every lab has a writeup with the failed attempts left in. Those teach me more than the payload that worked.

## Solved so far
| Date | Lab | Context | What broke it |
|---|---|---|---|
| 2026-12-04 | [Reflected DOM XSS via eval()](#/entry/reflected-dom-xss-eval) | JSON passed to `eval()` | Quote escaped, backslash not |
| 2026-12-05 | [Reflected XSS into a JavaScript string](#/entry/reflected-xss-js-string-angle-brackets-encoded) | Single-quoted JS string | Quote escaped, backslash not |
| 2026-12-05 | [Stored DOM XSS](#/entry/stored-dom-xss) | `innerHTML` after a weak escape | Only the first `<` and `>` replaced |
| 2026-12-06 | [Stored XSS into onclick](#/entry/stored-xss-onclick-event) | `onclick` JS string | HTML-encoded quote decoded before the JS runs |
| 2026-12-09 | [Event handlers and href blocked](#/entry/reflected-xss-event-handlers-href-blocked) | HTML body behind a tag allowlist | SVG `animate` sets `href` after load |

## What I see across them
The server escapes the quote and forgets the backslash in two labs. In a third, the quote is escaped but an HTML-encoded one slips through. Filters that list bad names lose to anything that builds the name later, like `animate` setting `href`.

The fourth lab taught me to read the description before testing. It said all events were blocked, and I still spent 715 requests proving it.

## Next
An expert lab, once the tooling is ready. I want to run the whole chain on it: probe the parameter, enumerate the filter, craft the payload, and confirm execution in a browser. The tooling is described in [the hunter project](#/entry/ai-bug-bounty-hunter).
