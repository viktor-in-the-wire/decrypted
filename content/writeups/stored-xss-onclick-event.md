---
type: writeup
title: "Stored XSS into an onclick event with angle brackets, quotes and backslash escaped"
category: Web
date: 2026-12-06
summary: "The Website field ends up inside an onclick JavaScript string. The server escapes ' and \ but not an HTML-encoded quote, and the browser decodes it before the JS runs."
program: PortSwigger Web Security Academy
status: Solved
checked: 2026-12-07
readingTime: 5 min read
scope: "Practice lab, not a live target"
---

## Summary
The comment form on the blog has a stored XSS in the Website field. The value is put into an `onclick` attribute inside a JavaScript string. The server escapes `'` and `\` and HTML-encodes `"`, `<` and `>`, but it does not catch an HTML-encoded single quote (`&#39;`). The browser decodes the entity before running the JavaScript, so the string can be broken out of and `alert()` runs.

## Target
A blog with posts and a comment section under each post. When you post a comment you can fill in a name, an email and a website. The website turns the comment author's name into a link.

## Vulnerability class
Stored cross-site scripting (XSS), in an attribute context. The input is saved by the server and placed inside the `onclick` event handler of the author link. Because the payload lives inside `onclick`, it runs when someone clicks the author's name, so it needs victim interaction.

## Severity / impact
What I demonstrated: JavaScript runs in the browser of a visitor who clicks the author link on my comment. My proof of concept was only `alert()`.

What is possible but I did not test: stealing session cookies or acting as the victim. That depends on things I did not check, like `HttpOnly` cookies. The click requirement also limits it, so on a real program I would rate it lower than a stored XSS that fires on page load.

## Steps to reproduce

### Find where the `onclick` is
I started looking around the webpage to find where the `onclick` event could be. Then I found it in the website field, which a user can fill in when posting a comment under a blog post.

![Comment form with the Website field filled in, and the posted comment with the author name as a link](https://u.cubeupload.com/localhost_user/668Screenshot2026120523.png)

We are located inside a JavaScript string with `'` and `\` escaped, and `"`, `<` and `>` HTML-encoded.

```javascript
<a id="author" href="http://hey.com" onclick="var tracker={track(){}};tracker.track('http://hey.com');">
```

![DevTools showing the author link and its onclick attribute](https://u.cubeupload.com/localhost_user/7a6Screenshot2026120523.png)

### First attempt (failed)
I tried the payload
```html
http://ESCAPED \') + alert();//
```

but it didn't work. I got this
```javascript
onclick="var tracker={track(){}};tracker.track('http://ESCAPED\\\\\') + alert();//');"
```

![First attempt: how the server escaped the quote and the backslash](https://u.cubeupload.com/localhost_user/764Screenshot2026120523.png)

This showed me that `'` is escaped as `\'` and `\` is escaped as `\\`. I tried a couple of things but couldn't figure it out. It was not an easy lab.
But the idea is simple: we need to trick the sanitization and get outside of the `track()` function, use an arithmetic operator to add our `alert()` call, and then use `//` to ignore everything after it. It sounds easy but it is not...

### Second attempt (failed)
I tried
```javascript
http: \\') + alert();//
```

but got:
```javascript
...('http:// i am free \\\\\') + alert();//')
```

The server escaped the backslash again, so my own backslash did not cancel anything.

### Trying the `href` (dead end)
I saw that the input also goes inside an `href` attribute, so I decided to try `javascript:alert()`

    href="http: javascript:alert()"

The interesting thing is that I got redirected to the page

    about:blank#blocked

![The javascript: href attempt ends on about:blank#blocked](https://u.cubeupload.com/localhost_user/c85Screenshot2026120523.png)

### Working payload
After a bit of thinking I asked an AI for some clues. At first it gave me things that weren't right. I steered it with what we knew at that point and it came up with a brilliant idea which I am very jealous of. The idea is to send an encoded single quote so we can escape the function without the server even knowing about it. The server only checks for a literal `'` and `\`, but it doesn't check for the encoded version of a single quote, which is `&#39;`. There is one detail to get right: **we are NOT URL encoding, we are HTML encoding.** To reproduce this you need to use the **numeric entities** option in CyberChef.

![CyberChef: To HTML Entity with numeric entities](https://u.cubeupload.com/localhost_user/e91Screenshot2026120523.png)

Payload (posted in the **Website** field):

```
http: i am free &#39;) + alert();//
```

![The decoded onclick, with the string closed and alert() added](https://u.cubeupload.com/localhost_user/8e7Screenshot2026120523.png)

### Lab solved
![alert() firing after clicking the author link](https://u.cubeupload.com/localhost_user/59Screenshot2026120523.png)

![Lab solved banner](https://u.cubeupload.com/localhost_user/670Screenshot2026120523.png)

## Why it works
The server only looks for literal `'` and `\` characters in the input and escapes those. An HTML entity like `&#39;` is neither, so it passes through as it is. But the value sits inside an HTML attribute (`onclick="..."`), and the browser decodes HTML entities in attribute values before it hands the text to the JavaScript engine. So by the time the JavaScript runs, `&#39;` has become a real `'`, which ends the string and lets me add my own code.

## Why the first attempts failed
Both of them tried to use a literal `'` and `\`, which is exactly what the server is looking for. It turned `'` into `\'` and `\` into `\\`, so I could never get out of the string. The `javascript:` idea in the `href` did not work either, because the browser ended up on `about:blank#blocked`.

## Root cause
The code escapes for the wrong context. It treats the input as a JavaScript string, but the string lives inside an HTML attribute, so the browser decodes it twice: first as HTML, then as JavaScript. Escaping only the JavaScript characters is not enough when the HTML layer can still produce them.

## Remediation
The real fix is to not build inline JavaScript out of user input. Put the value in a `data-` attribute or pass it through a JavaScript variable that was encoded with a proper JSON encoder, and attach the click handler in a script. If the value has to be in an inline handler, encode it for JavaScript first and then for HTML. A Content Security Policy that blocks inline event handlers would add another layer. The website value should also only be accepted when it starts with `http://` or `https://`.

## Takeaways
- When the input is inside an attribute, there are two parsers: the HTML one runs first and the JavaScript one second. A filter that only knows about one of them can be bypassed through the other.
- Encoding matters: this was HTML encoding (numeric entities), not URL encoding.
- Escaped output in DevTools tells you exactly what the filter does. Reading it after every failed attempt is what showed me the `'` and `\` rules.
- I would have stayed stuck much longer without a hint. Next time I want to list every parser the input passes through before asking.
