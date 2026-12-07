---
type: writeup
title: "Reflected DOM XSS via eval() on a server JSON response"
category: Web
date: 2026-12-04
summary: "A search term reflected into JSON that the page passes to eval(). The server escaped the quote but not the backslash. Includes the HTML payloads I tried first and why they did nothing."
program: PortSwigger Web Security Academy
status: Solved
checked: 2026-12-04
readingTime: 4 min read
scope: "Practice lab, not a live target"
---

## What I thought at first

- I knew the lab was "reflected DOM XSS" and that `?search=` ends up in an `<h1>`.
- I assumed my input was being put into HTML, so I tried HTML-context payloads:
  - `"<script>alert()</script>`
  - `"<img src=x onerror=alert()>`
- Nothing fired, and the reflected `<h1>` disappeared whenever I used these payloads.

**My mistake:** I guessed payloads before checking where my input actually lands.
I also read the `<h1>` disappearing as "the payload got filtered". It actually meant the page's JS was crashing.

## How I got to the answer

1. Read the page JS. The `<h1>` is set with `h1.innerText`, which is a safe sink (plain text, no HTML parsing). That's why the HTML payloads did nothing.
2. Found the dangerous line:
   ```js
   eval('var searchResultsObj = ' + this.responseText);
   ```
   `this.responseText` is the server's response to `GET /search-results?search=...`.
   `eval` runs a string as JavaScript. That's the **sink**. `window.location.search` is the **source**.
3. Opened DevTools, then the Network tab, and read the raw response:
   ```
   {"results":[],"searchTerm":"MYINPUT"}
   ```
   My input is inside a JS string, so this is a JS-string context, not an HTML one.
4. Tested how the server escapes characters:
   - `"` becomes `\"` (the server escapes it).
   - `\` is left alone (the server does not escape it).
5. Used that gap. I sent `\"`, and the server turned it into `\\"`:
   - `\\` is one literal backslash.
   - The `"` after it is now a real, unescaped quote, so it closes the string.
6. First attempt `\"alert()//` closed the string, but the result was invalid JS (see section 4), so `eval` threw and nothing ran.
7. Fixed the syntax so the whole `eval` string is valid:
   ```
   \"}+alert()//
   ```
   Final string that `eval` sees:
   ```js
   var searchResultsObj = {"results":[],"searchTerm":"\\"}+alert()//"}
   ```
   - `\\"` closes the string
   - `}` closes the object
   - `+alert()` is an expression joined to the object, so `alert()` runs
   - `//` comments out the leftover `"}` that the server added

## The XSS contexts

Where your input lands decides which payload works. Always find the context first.

| Context | Example of where input lands | What you need | Payload shape |
|---|---|---|---|
| HTML body | `<div>INPUT</div>`, `innerHTML`, `document.write` | Inject a tag the browser will parse | `<img src=x onerror=alert(1)>` |
| HTML attribute | `<input value="INPUT">` | Close the attribute quote, add an event handler | `" onmouseover=alert(1) x="` |
| JS string | `var x = "INPUT";` or JSON passed to `eval` | Close the string with a quote, then write valid JS | `"-alert(1)-"` or `\"}+alert()//` |

- HTML tags only mean something to the HTML parser. In a JS string, `<script>` is just text.
- `innerText` and `textContent` are safe sinks, because they never parse HTML.
- Dangerous sinks to grep for: `eval`, `innerHTML`, `outerHTML`, `document.write`, `setTimeout("string")`, `Function(...)`, jQuery `.html()`.

## Why `+`, `-`, `*` (the joiner) matter

After you close the string, your code sits right next to the server's code.
The whole thing must still be **valid JavaScript**, or `eval` throws a SyntaxError and nothing runs.

My first try, `\"alert()//`, produced:
```js
{"results":[],"searchTerm":"\\"alert()//"}
```
After a string value, an object literal expects `,` or `}`. It got an identifier (`alert`), so the result was a syntax error.

An operator between two values makes them one expression. Any of these work:
- `"abc" + alert(1)`
- `"abc" - alert(1)`
- `"abc" * alert(1)`

JS evaluates both sides to compute the result. Evaluating `alert(1)` means calling it, which is the goal.
It doesn't matter that `"abc" - 1` is `NaN`. The code already ran by then.

Rule of thumb: the joiner turns "string, then my code" into one valid expression. Then close any open structure (`}`, `]`, `)`) and use `//` to comment out whatever the server appends.

Common joiners: `+`, `-`, `*`, `/`, `,`, `;` (when you're at statement level), `&&`, `||`.

## Takeaways (don't forget these)

1. **Find the context before choosing a payload.** Read the raw response (Network tab or view-source), not just the rendered page.
2. **An element vanishing means a JS error.** It doesn't mean "filtered". Check the console.
3. **Escaping can be incomplete.** If `"` is escaped but `\` isn't, send `\"`. Your backslash cancels the server's one.
4. **Make the whole thing valid JS.** Paste your payload into the template and ask "is this valid?":
   `var obj = {"results":[],"searchTerm":"<PAYLOAD>"}`
   Close the string, use a joiner, close the structure, comment out the rest.
5. **Source and sink.** Source is where attacker data enters (`location.search`, `location.hash`, response data). Sink is where it gets executed or parsed (`eval`, `innerHTML`, ...). Look for a path from one to the other with no sanitization.
6. For real programs: grep harvested JS for `eval(`, `innerHTML`, `document.write`, then trace back to which source feeds it.

## Quick payload checklist for next time

- [ ] Send a unique marker (`xyz123`) and see where it lands in the raw response
- [ ] Send `"`, `'`, `\`, `<`, `>` one at a time and see which are escaped or encoded
- [ ] Decide the context (HTML body / attribute / JS string)
- [ ] Build the payload for that context
- [ ] Paste it into the surrounding code mentally. Is it valid?
- [ ] Check console errors if nothing fires
