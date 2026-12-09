---
type: writeup
title: "Reflected XSS with event handlers and href attributes blocked"
category: Web
date: 2026-12-09
summary: "The search term lands in the page body, but the filter only allows 11 mostly SVG tags and blocks every event handler and href. An SVG animate element sets the href after the page loads, so the filter never sees it. Three failed payloads, and the one space that decided it."
program: PortSwigger Web Security Academy
status: Solved
checked: 2026-12-09
readingTime: 6 min read
scope: "Practice lab, not a live target"
---

## Summary
A Reflected XSS vulnerability in the search function of the blog. The search term is placed in the page body inside an `<h1>`. A filter allows only a short list of tags and blocks all event handlers and `href` on anchors. I used an SVG `<animate>` element inside an `<a>` to set the `href` after the page loads. The filter only checks attribute names written in the request, so it never saw `href` as an attribute on the tag.

## Target
A blog with a search bar that lets a user search for posts. Lab URL: `https://0a6b0077031c3cd3807fae3300ae0075.web-security-academy.net/`.

## Vulnerability class
Reflected cross-site scripting (XSS) in an HTML body context. The payload is part of the request, so the victim has to open a link I crafted and also click the vector. That makes it less dangerous than a stored XSS.

## Severity / impact
What I demonstrated: JavaScript runs in the browser of a user who opens the crafted link and clicks the "Click" text. My proof of concept was only `alert()`.

What I did not test: stealing session cookies or impersonating a user. The victim has to open a link and click, so I would rate this lower than a stored XSS.

## Steps to reproduce

### Find where the input lands
I searched for a harmless term (`xss`) and read the page source. The only place it shows up is here:

```html
<h1>0 search results for 'xss'</h1>
```

The input lands in the HTML body, so I can inject tags. I first looked at the comment section, but comments are stored XSS and this lab is reflected, so the search bar is the target.

### Work out what the filter blocks and allows
- `<b>xss</b>` returned "Tag is not allowed".
- `<a>hey</a>` was allowed, but the `/` in the closing tag gets encoded.
- `<a onclick="alert(1)">test</a>` returned "Event is not allowed".

### Check the tag list
I guessed `<input>`, `<form>` and `<button>`, because they can react to a click without an event handler. I had Claude test them and all three returned "Tag is not allowed". Then I had it test 178 tags against `/?search=<tag>`. Only 11 are allowed:

`a`, `animate`, `circle`, `discard`, `ellipse`, `image`, `line`, `rect`, `svg`, `text`, `title`

So the filter is an allowlist, and almost everything on it is SVG.

### Check events
I had Claude test 118 event names on the allowed tags. After 715 requests none had passed, every one returned "Event is not allowed". The lab description already says all events are blocked, so this run was a waste of requests.

### First attempt (failed)
From memory I tried `<button type="submit" value=alert()>`. `button` is not on the allowlist, and `value` is only data, it never runs code.

### Second attempt (failed)
```
<svg><a hey="javascript:alert()"><animate attributeName=hey to=href><text x="20" y="20">Click</text></svg>
```
I had `attributeName` and `to` the wrong way around. It changes `hey` into the word "href", which does nothing.

### Third attempt (failed)
```
<svg><a><animate attributeName=href values=javascript:alert()/><text x=20 y=20>Click</text></a>
```
The filter passed it (HTTP 200) but nothing worked. There is no space before `/>`, so the `/` became part of the unquoted value (`javascript:alert()/`). `<animate>` never closed, and `<text>` ended up inside it where it is not shown.

### Working payload
```
<svg><a><animate attributeName=href values=javascript:alert() /><text x=20 y=20>Click</text></a>
```
With the space before `/>`, the alert fired after I clicked "Click".

### Lab solved
![Solved Lab](https://u.cubeupload.com/localhost_user/745Screenshot2026120523.png)

## Why it works
`<animate attributeName=href values=javascript:alert()>` inside the `<a>` sets the `href` of its parent after the page loads. The filter blocks `href=` as an attribute on an anchor, but here `href` is only the value of `attributeName`, so the filter does not see it. The `/>` closes `<animate>`, so `<text>` becomes a child of `<a>`. The `<text>` holds the visible "Click" label. Clicking it follows the link and runs `javascript:alert()`.

## Why the first attempts failed
`onclick` is an event handler and all of them are blocked. `<input>`, `<form>` and `<button>` are not on the tag allowlist. `value=alert()` is only data. In the `hey` attempt I swapped the roles of `attributeName` and `to`. In the third attempt the missing space before `/>` kept `<animate>` from closing.

## Root cause
The filter checks the attribute names written in the request. It does not check what the page changes after it loads. An allowed SVG animation element can set an attribute that the filter blocks in the source. A blocklist of attributes is a weak way to stop XSS, and a tag allowlist that includes `animate` lets this through.

## Remediation
Encode user input for the HTML context (`<` and `>` as `&lt;` and `&gt;`) instead of trying to filter tags and attributes. If some HTML has to be allowed, use a well-tested sanitizer library and do not allow `animate` or `set`. A Content Security Policy that blocks inline scripts and `javascript:` URLs is an extra layer on top.

## What I thought first vs what was true
First I thought a button or input inside a form would work because it reacts to a click. That was wrong, because those tags are not allowed. I also assumed all attributes were blocked, but the description only says events and anchor `href`. The real gap was that `href` can be set by `<animate>` instead of being written on the tag.

## Takeaways
- Read the lab description first. It already said all events are blocked, so I did not need an event enumeration.
- Check an assumption from memory against the real response before relying on it.
- A filter checks names in the source. A value, or something that changes the page after it loads, can sit outside what it inspects.
- Unquoted attribute values end at a space or `>`. When a payload looks right and fails, check the spacing.
- Read the raw reflection in the source, not the rendered page.

## Mistakes and habits to work on
- I remembered `<button value=alert()>` "vividly" and it was wrong. I need to test first.
- I swapped `attributeName` and `to`, and lost the space before `/>`. I should compare my payload with the working one character by character.
- When I got confused I asked for the answer. It works better to say what I do not understand and ask for short answers.
