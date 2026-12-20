# Unit 1 Network Analysis (`NETWORK.md`)

**Live GitHub Pages URL:** `https://SandipGhimire.github.io/WT-Site-1/`

---

## 1. Full Anatomy of the Page URL

| Component | Value | Meaning |
| :--- | :--- | :--- |
| **Scheme (Protocol)** | `https` | Hypertext Transfer Protocol Secure — encrypts traffic between browser and server using TLS. |
| **Host (Domain)** | `SandipGhimire.github.io` | The server hostname hosted on GitHub Pages that DNS resolves to an IP address. |
| **Path** | `/WT-Site-1/` | The specific repository directory on the host; GitHub Pages automatically serves `index.html` for this path. |
| **Query String (Optional)** | `?category=Basic&sort=cost-asc` | Optional `URLSearchParams` appended when sharing a filtered view. |

---

## 2. DNS Lookup Result (`nslookup`)

Command run in terminal:

```bash
nslookup SandipGhimire.github.io
```

Actual output:

```text
Server:		1.1.1.1
Address:	1.1.1.1#53

Non-authoritative answer:
Name:	SandipGhimire.github.io
Address: 185.199.108.153
Name:	SandipGhimire.github.io
Address: 185.199.109.153
Name:	SandipGhimire.github.io
Address: 185.199.110.153
Name:	SandipGhimire.github.io
Address: 185.199.111.153
```

**What this shows:** The recursive DNS resolver (`1.1.1.1` on UDP port `53`) translates `SandipGhimire.github.io` into four redundant IPv4 addresses belonging to GitHub Pages' CDN (Fastly) so the browser knows where to open the TCP/TLS connection.

---

## 3. HTTP Requests & Status Codes (First Load)

When opening `https://SandipGhimire.github.io/WT-Site-1/` in Chrome DevTools (**Network** tab, with *Disable cache* unchecked for normal testing or on a hard first visit):

| Resource | HTTP Method | Status Code | Meaning |
| :--- | :--- | :--- | :--- |
| `/WT-Site-1/` (`index.html`) | `GET` | `200 OK` | The browser requested the HTML document and GitHub Pages returned it successfully. |
| `/WT-Site-1/data.json` | `GET` | `200 OK` | JavaScript's `fetch('./data.json')` requested the school records file and received the JSON payload successfully. |

> **Screenshot:** Add your DevTools Network tab screenshot of the live site first load here:
> `![DevTools first load showing 200 OK for index.html and data.json](images/devtools-first-load.png)`

---

## 4. Three Key HTTP Response Headers

Inspecting the response headers of the live GitHub Pages requests in DevTools shows headers such as:

1. **`content-type`** (e.g., `text/html; charset=utf-8` for `index.html` and `application/json; charset=utf-8` for `data.json`):
   Tells the browser the MIME type and character encoding of the response body so it parses HTML as a webpage and JSON as structured data.
2. **`cache-control`** (e.g., `max-age=600`):
   Instructs the browser and intermediate caches how long (in seconds — here 10 minutes) the file can be reused before revalidating with the server.
3. **`etag`** (e.g., `W/"..."` or `"..."`):
   A unique version fingerprint (entity tag) of the file. On future requests, the browser sends this value in `If-None-Match` so the server can check if the file changed without re-downloading it.

> **Screenshot:** Add your DevTools Headers panel screenshot from the live site here:
> `![DevTools response headers for live GitHub Pages site](images/devtools-headers.png)`

---

## 5. What Happens on a Second Load (Caching & `304`)

When refreshing the live page a second time:
- Within the `cache-control: max-age=600` window, the browser serves `style.css`, `script.js`, and images directly from **disk cache** or **memory cache** (`200 (from disk cache)` / `(memory cache)`), avoiding unnecessary network transfer.
- When the browser revalidates `index.html` or `data.json` using the stored `ETag` (`If-None-Match` request header) and the file has not changed on GitHub Pages, the server responds with **`304 Not Modified`** (empty body), telling the browser to reuse its cached copy.

> **Screenshot:** Add your DevTools Network tab screenshot on reload showing `304` or `(from disk cache)` here:
> `![DevTools second load showing 304 Not Modified / cache hits](images/devtools-second-load.png)`

---

## 6. Is This Site Static or Dynamic?

This site is a **static website** (with client-side interactivity):

- **Why it is static:** GitHub Pages only hosts and serves pre-existing static files (`index.html`, `style.css`, `script.js`, `data.json`, and `images/`). Every visitor receives the exact same files over HTTPS—there is **no server-side programming** (no PHP, Node.js, Python, or database running on the server to generate HTML per request).
- **How interactivity works:** Search, filtering, sorting, the `reduce()` summary panel, the CSS bar chart, dark mode, and user-submitted schools all run **client-side in the user's browser** using JavaScript and `localStorage`.
