---
type: writeup
title: "Reflected XSS into a JavaScript string, angle brackets and double quotes HTML-encoded, single quotes escaped"
category: Web
date: 2026-12-05
summary: "The search term lands in a single-quoted JS string. The server escapes the quote but not the backslash, so sending ' closes the string anyway. Two failed payloads and why a syntax error kills the whole script block."
program: PortSwigger Web Security Academy
status: Solved
checked: 2026-12-05
readingTime: 5 min read
scope: "Practice lab, not a live target"
---

## Summary
A Reflected XSS vulnerability in the search function of the blog. The search term gets placed inside a JavaScript string (`var searchTerms = '...'`) and the server only escapes the single quote with a backslash, but not the backslash itself. Because of that I can send `\'`, the server's backslash cancels mine and the quote closes the string, meaning the rest of my input runs as JavaScript.

## Target
The target is a blog website with a search bar that lets a user search for posts. The search term is put inside a script block on the results page. Lab URL: `https://0ad000c404ad256b81769896004e009e.web-security-academy.net/` (no exploit server).

## Vulnerability class
It is a Reflected Cross-site scripting (XSS) vulnerability in a JavaScript string context. The payload is part of the request, so the victim has to open a link that I crafted. That makes it less dangerous than a Stored XSS.

## Severity / impact
What I demonstrated is that JavaScript runs in the browser of anyone who opens the crafted link. My proof of concept was only `alert()`.

What I did not test is stealing session cookies or impersonating a user. Whether that is possible depends on things I did not check, like if the session cookie is `HttpOnly`. Since the victim has to click a link, I would rate this lower than a Stored XSS.

## Steps to reproduce

### Find where the input lands
I searched for a harmless term (`xss`) and read the page source. This is where it shows up:

```html
<script>
    var searchTerms = 'xss';
    document.write('<img src="/resources/images/tracker.gif?searchTerms='+encodeURIComponent(searchTerms)+'">');
</script>
```

The input lands inside a JS string wrapped in single quotes. The value is later used in the `<img>` URL, but it goes through `encodeURIComponent` first, which encodes the symbols, so trying to escape from the `<img>` tag is the wrong target. The variable is the one to attack.

![Page source with the searchTerms variable](https://u.cubeupload.com/localhost_user/d38Screenshot2026120523.png)

### Work out what the server does to my input
From the title, `<`, `>` and `"` are HTML encoded and `'` is escaped, meaning a `'` becomes `\'`. Then I checked what happens to a backslash: `\\`

![How the server treats the characters](https://u.cubeupload.com/localhost_user/18cScreenshot2026120523.png)

### First attempt (failed)
```
\'
```
The string closed but nothing executed.

### Second attempt (failed)
```
\' alert() //
```
Nothing executed again. Nothing connects the closed string with `alert()`, so it is a syntax error, and when that happens the whole script block stops running.

![Second attempt](https://u.cubeupload.com/localhost_user/7aeScreenshot2026120523.png)

### Working payload
```
\'+alert();//
```
I put it in the search field (**https://0a6500ab049b951880c1ea5400ff0092.web-security-academy.net/?search=%5C%27%2Balert%28%29%3B%2F%2F**) and the alert fired.

![Working payload and alert](https://u.cubeupload.com/localhost_user/424Screenshot2026120523.png)

### Lab solved
![Lab solved banner](https://u.cubeupload.com/localhost_user/a0cScreenshot2026120523.png)

## Why it works
I send `\'`. The server only escapes the single quote, so it adds its own backslash in front of it and the line becomes `\\'`. The server's backslash escapes mine, so mine turns into a normal `\` and the `'` after it has nothing in front of it anymore, which means it acts as the real closing quote of the string. After that, `+` joins the string and `alert()` into a valid expression so there is no error, and `//` comments out everything after it on that line (the leftover `';`).

## Why the first attempts failed
`\'` closed the string, but the leftover `';` at the end of the line opened a new string that never ends, which is a syntax error. `\' alert() //` had nothing between the closed string and `alert()`, so it was also a syntax error. A syntax error makes the browser skip the entire `<script>` block, which is why even `alert()` never ran. The payload has to leave the whole line as valid JavaScript: close the string, join with an operator, run the code, then comment out the rest.

## Root cause
The server escapes `'` but not `\`. Because of that an attacker can use their own backslash to cancel the escape. When user input goes into a JS string, the backslash has to be handled too, not only the quote.

## Remediation
Don't build JavaScript out of user input. The value should be passed in a safer way, for example as JSON encoded with a proper function, or read from the page with `textContent`. If it really has to go inside a JS string, escape the backslash first and then the quotes, and also encode `<` so `</script>` can't close the block. A Content Security Policy that blocks inline scripts is an extra layer on top of that.

## What I thought first vs what was true
First I wanted to escape from the `<img>` tag. After one try I realized that `encodeURIComponent` encodes the symbols, so I targeted the variable instead. I also said that the server "encodes" the single quote, but it only escapes it, and the missing escape for `\` was the real bug.

## Takeaways
- Find the context in the raw source before picking a payload.
- `encodeURIComponent` is applied before the `<img>`, so the `<img>` was the wrong target. The vulnerable spot was the JS string.
- If a server escapes `'` with `\` but not `\` itself, send `\'`.
- The payload has to leave the whole line valid: close the string, add a joiner (`+`), run the code, then `//`.
- A syntax error in a script block stops the whole block.

## Mistakes and habits to work on
- I tested before writing a prediction. I skipped the `a'b` test I was asked to predict.
- I did not write down my first failed attempts when they happened, and they are part of what I learned.
