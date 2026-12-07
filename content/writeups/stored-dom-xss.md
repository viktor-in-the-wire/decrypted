---
type: writeup
title: "Stored DOM XSS through a broken escapeHTML and innerHTML"
category: Web
date: 2026-12-05
summary: "A client-side escape function that only replaces the first < and > feeds innerHTML. A comment starting with <> lets a real tag through; script tags fail, event handlers do not."
program: PortSwigger Web Security Academy
status: Solved
checked: 2026-12-05
readingTime: 5 min read
scope: "Practice lab, not a live target"
---

## Summary
The comment section of the blog has a stored DOM XSS. The page's own JavaScript runs comment input through a broken escape function (`escapeHTML`) and then writes it to the page with `innerHTML`. A comment that starts with `<>` followed by an HTML tag gets past the escaping, and the tag is turned into a real element in the browser of everyone who opens the post.

## Target
A blog website with blog posts and a search bar that lets users search for posts. Under each post is a comment section where users can post comments. I tested the post at `post?postId=10`. The comments are not part of the page HTML. They are loaded by JavaScript from `/post/comment`.

## Vulnerability class
Stored DOM-based cross-site scripting (XSS). The input is saved by the server, but the dangerous part happens in the browser: client-side JavaScript takes the stored comment and writes it into the DOM in an unsafe way. It has a bigger impact than reflected XSS because nobody has to click a crafted link. Anyone who opens the post loads the payload.

## Severity / impact
What I demonstrated: JavaScript runs in the browser of any visitor who opens the post, with no click needed, and the payload stays there until the comment is removed. My proof of concept was only `alert()`.

What is possible but I did not test: stealing session cookies and impersonating a logged in user, or reading private account information. Whether this works depends on things I did not check, like whether the session cookie is `HttpOnly`. On a real program I would rate this as medium to high, depending on what the visitor can do on the site, and I would not call it critical.

## Steps to reproduce

### Locate where comments are rendered
Open any post page, for example `post?postId=10`. The comments are loaded by a script (`loadComments('/post/comment')`) from `/resources/js/loadCommentsWithVulnerableEscapeHtml.js`, not written in the page HTML.

![Locate comments](https://u.cubeupload.com/localhost_user/Screenshot2026120523.png)

### Read the client-side code
The script has an `escapeHTML` function that tries to encode `<` and `>`. It uses `.replace` with a plain string, which only replaces the first match of each. Any later `<` or `>` is left as it is.

![escapeHTML function](https://u.cubeupload.com/localhost_user/e2dScreenshot2026120523.png)

The function is called on the comment author and the comment body. The comment body is then written to the page with `innerHTML`. I confirmed the `innerHTML` sink for the body.

![Sink where the escaped value is written](https://u.cubeupload.com/localhost_user/e19Screenshot2026120523.png)

### First attempt (failed)
I used the first match behaviour by starting the comment with `<>`, so the escaping uses up its replacements on those, and then added a script tag:

```
<><script>alert()</script>
```

Result: the comment showed only `<>` and nothing executed.

![First payload submitted](https://u.cubeupload.com/localhost_user/13aScreenshot2026120523.png)
![Result on the page](https://u.cubeupload.com/localhost_user/873Screenshot2026120523.png)

### Working payload
Same idea, but with a tag that runs code through an event instead of a script tag:

```
<><img src=x onerror=alert()>
```

Posted in: **comment body**

Result: the page loaded the comment, the image failed to load, `onerror` ran and the alert fired. It fires every time the post is opened.

![Working payload submitted](https://u.cubeupload.com/localhost_user/22bScreenshot2026120523.png)

![Alert firing](https://u.cubeupload.com/localhost_user/41dScreenshot2026120523.png)

### Lab solved
![Lab solved banner](https://u.cubeupload.com/localhost_user/443Screenshot2026120523.png)

## Why it works
There are two problems that work together. First, `escapeHTML` uses `.replace('<', ...)` and `.replace('>', ...)` with plain strings, so it only changes the first `<` and the first `>`. The `<>` at the start of my comment uses up both of those, and the `<` and `>` of the `<img ...>` tag after it are left untouched. Second, the script writes the result with `.innerHTML`, which takes a string and builds real HTML elements from it. So the `<img>` becomes a real element, the image fails to load, and `onerror` runs.

## Why the first attempt failed
The `<>` trick worked the same way in the first attempt, but the payload used a `<script>` tag. A `<script>` added with `.innerHTML` is never executed. This is a rule in the HTML specification, not a security filter that someone added. Event handlers have no such rule, so a tag like `<img src=x onerror=...>` still runs its code. Other tags that fire an event on their own (like `svg` or `iframe`) would work too.

## Root cause
The code treats user input as safe HTML after a weak escape step. The escape function only encodes the first `<` and `>`, and the sink (`innerHTML`) parses whatever it gets as HTML. Either one alone would not be enough: with a correct escape function the payload would be encoded, and with a text-only sink the payload would show as plain text.

## Remediation
The real fix is to write comments to the page with `textContent` (or `innerText`), so the browser treats them as text and not as HTML. That removes the whole problem, whatever the comment contains.

Changing `.replace` to `.replaceAll` would fix this specific bug, but it is still a blocklist of two characters. It does not cover `&`, `"` or `'`, which matter in other contexts, so I would only treat it as a patch. If HTML really has to be shown, use a well tested sanitizer library. A Content Security Policy would add another layer, because it can block inline event handlers like `onerror`.

## What I thought first vs what was true
I confused `innerHTML` with `innerText` and thought it would neutralize any payload. It is the opposite: `innerHTML` is the dangerous sink here, and `innerText` and `textContent` are the safe ones. I found out by testing instead of reading the code for longer. When the first payload failed, I remembered from an earlier lab that `<script>` does not run through `innerHTML`, and switched to `<img>`.

## Takeaways
- Reading the JavaScript showed me the bug before I tested anything. The escape function and the sink were both visible in the source.
- `.replace` with a string only replaces the first match.
- `innerHTML` skips `<script>` but not event handlers.
- When I trace a function, I need to follow it all the way to the sink. I got confused about where the escaped value ends up.

## Mistakes and habits to work on
- I called two things a "critical finding" before a payload had run. Until it runs, it is a lead.
- I tested before writing down what I expected to happen. I need to make a prediction first, so that a wrong result teaches me something.
