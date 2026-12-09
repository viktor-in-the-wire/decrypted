---
type: post
title: "Write short. I only read the payload."
category: Learning
date: 2026-12-09
summary: "Halfway through the href lab I told Claude to stop giving me pages of theory. What changed in how I use it for labs, and the one space that made the payload work."
---

## The moment
I was stuck on the lab with the blocked event handlers and `href`. I had an idea with `<animate>` and `<a>` but I could not find anything about it on the internet. I asked for information, and I got a long, careful, well organised answer, with hints and questions.

I did not read it. I scrolled to find the payload. At some point I wrote back that I could not read a whole page of text every time, and that I wanted it short and direct. I know it is good to be questioned, but at some point it is annoying and I stop reading.

## What changed
Lab mode is now short. One or two lines, the real thing, then the next small step. If I ask for the answer I get it, and it goes in the writeup as a mistake I made.

For real programs I do not want questions at all. That became [its own mode in the hunter setup](#/entry/ai-bug-bounty-hunter).

## The space
My payload failed three times. The last version looked right to me:

```
<svg><a><animate attributeName=href values=javascript:alert()/><text x=20 y=20>Click</text></a>
```

Claude pointed out that there is no space before `/>`. In an unquoted attribute value, the value ends at a space or `>`. So the `/` became part of the value, `<animate>` never closed, and `<text>` ended up inside it. With a space it worked:

```
<svg><a><animate attributeName=href values=javascript:alert() /><text x=20 y=20>Click</text></a>
```

I did not know a space could matter that much. The full story is in [the writeup](#/entry/reflected-xss-event-handlers-href-blocked).

## What I do now
- I say what I do not understand instead of asking for the answer.
- I compare a failing payload with a working one character by character.
- I test an idea before I trust that I remember it. I was sure `<button value=alert()>` was a real thing, and it was not.
