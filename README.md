# decrypted

Writeups from labs and practice, kept in public: **https://viktor-in-the-wire.github.io/decrypted/**

I'm early in offensive security, with bug bounty as the focus. The site holds my PortSwigger Web Security Academy writeups, including the failed attempts and what each one taught me.

## How it's built

A static site with no build step. `index.html` loads `support.js`, which reads Markdown files from `content/` and routes between pages with the URL hash (`#/writeups`). Plates in `plates/` are dithered black-and-white images.

To run it locally, serve the folder over HTTP, since browsers block `fetch` on `file://`:

```
python -m http.server 8080
```

## Contact

GitHub: [viktor-in-the-wire](https://github.com/viktor-in-the-wire)
