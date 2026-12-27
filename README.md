<div align="center">

<img src="public/logo.svg" alt="" width="140" />

# Pizza Engineering

[![Version](https://img.shields.io/github/v/release/cihataykas/pizza-engineering?label=version&color=d8412f)](https://github.com/cihataykas/pizza-engineering/releases)
[![Release](https://img.shields.io/github/actions/workflow/status/cihataykas/pizza-engineering/release.yml?branch=main&label=release)](https://github.com/cihataykas/pizza-engineering/actions/workflows/release.yml)
[![License](https://img.shields.io/badge/license-noncommercial-1e5a48)](LICENSE)

**[pizzaengineering.cihataykas.com](https://pizzaengineering.cihataykas.com)**

</div>

Software engineering, data and AI concepts, explained in a pizza shop. Pick a topic from Algorithms, Data Structures, Math, Software Engineering, Internet, JavaScript, Frontend, React, Mobile, Swift, iOS, Android, Backend, Node.js, .NET, DevOps, Data Science & ML or AI Engineering, press play, and watch a short episode that a 12-year-old can follow.

There are no videos here. Every drawing and every movement is code. Every episode can be watched in ten languages: English, Chinese, Hindi, Spanish, Arabic, French, Portuguese, German, Japanese and Turkish. The voice is English in all of them, and can be turned off.

**Türkçe:** Yazılım mühendisliği, veri ve yapay zekâ kavramlarını bir pizzacı üzerinden anlatan kısa bölümler. Algorithms, Data Structures, Math, Software Engineering, Internet, JavaScript, Frontend, React, Mobile, Swift, iOS, Android, Backend, Node.js, .NET, DevOps, Data Science & ML veya AI Engineering kategorisinden bir konu seç, oynat ve izle. Bütün çizimler ve animasyonlar koddur. Bölümler Türkçe ve İngilizce dahil on dilde izlenebilir. Seslendirme her dilde İngilizcedir ve kapatılabilir.

## Episodes

| Algorithms | Data Structures | Software Engineering |
| --- | --- | --- |
| Algorithm | Array & linked list | Abstraction |
| Big O | Stack & queue | Coupling & cohesion |
| Binary search | Hash map | Dependency injection |
| Recursion | Dynamic array | Testing |
| Bubble sort | Set | Git & version control |
| Merge sort | Tree | Debugging |
| Quicksort | Binary search tree | Technical debt |
| Two pointers | Balanced tree |  |
| Sliding window | Heap & priority queue |  |
| BFS | Trie |  |
| DFS | Graph |  |
| Dijkstra’s algorithm | LRU cache |  |
| Greedy algorithm | Bloom filter |  |
| Dynamic programming |  |  |

| Math |  |  |
| --- | --- | --- |
| Binary | Coordinates | Limit |
| Floating point | Pythagorean theorem | Derivative |
| Boolean logic | Area & scaling | Integral |
| Modulo | Triangles | Combinatorics |
| Prime numbers | Sine & cosine | Probability |
| Function | Vectors | Birthday paradox |
| Linear function | Matrix | Bayes’ theorem |
| Exponential growth | Bézier curves | Percentiles |
| Logarithm | Fourier transform | Little’s law |

| Internet |  |  |
| --- | --- | --- |
| From URL to page | Routing & BGP | HTTP |
| Packet | Undersea cables | SSL & TLS |
| IP address | Latency & bandwidth | HTTPS & certificates |
| Port | TCP | Cookies & sessions |
| NAT | UDP | HTTP/2 & HTTP/3 |

| Data Science & ML | AI Engineering |
| --- | --- |
| Data cleaning | LLM |
| Mean & median | Token |
| Correlation & causation | Context window |
| A/B testing | Prompt engineering |
| Regression | Hallucination |
| Features & labels | Embedding |
| Train & test split | RAG |
| Overfitting | Structured output |
| Decision tree | Tool use |
| Clustering | Agent |
| Precision & recall | MCP |
| Gradient descent | Evals |
| Neural network | Prompt injection |
| Data drift | Fine-tuning |

| JavaScript | Frontend | React | Mobile |
| --- | --- | --- | --- |
| Arrow functions & this | Component | JSX | Native vs cross-platform |
| Strict mode | Props | Render & commit | App lifecycle |
| Error types | State | Virtual DOM | Navigation stack |
| Promise methods | Event | Keys | View recycling |
| Generators | Rendering | Hooks | Offline first |
| Async generators | Form validation | useEffect | Push notification |
| Memory leaks | Routing | Lifting state up | Permissions |
|  | Responsive design | Context | App release |
|  | Accessibility | Memoization |  |
|  | Async data | Server Components |  |
|  | Lazy loading |  |  |
|  | Infinite loading |  |  |
|  | Virtual scrolling |  |  |
|  | Performance profiling |  |  |
|  | Vite & Webpack |  |  |
|  | XSS |  |  |
|  | CSRF |  |  |
|  | Content Security Policy |  |  |

| Swift | iOS | Android |
| --- | --- | --- |
| Optionals | SwiftUI | Activity |
| Struct vs class | UIKit & view controller | Intent |
| Enums & pattern matching | @State & @Binding | Jetpack Compose |
| Protocols | Observable | Configuration change |
| Generics | Auto Layout | ViewModel |
| Closures | Main thread | Coroutines |
| ARC | SwiftData | Flow |
| Retain cycle | Keychain | Room |
| async/await & tasks | Background tasks | WorkManager |
| Actors | Code signing & TestFlight | Device fragmentation & App Bundle |

| Backend | Node.js | .NET | DevOps |
| --- | --- | --- | --- |
| API | Event loop | CLR & JIT | Container |
| Authentication & authorization | Non-blocking I/O | Garbage collection | CI/CD |
| Database | Callback, promise & async/await | Value & reference types | Canary & rollback |
| Transaction | Blocking the event loop | LINQ | Secrets |
| Cache | Modules & npm | Task & async/await | Infrastructure as code |
| Concurrency | Middleware | Request pipeline | DNS |
| Race condition | Streams | Service lifetimes | CDN |
| Idempotency | Backpressure | Entity Framework Core | Load balancer |
| Queue | Worker threads | Migrations | Autoscaling |
| Rate limiting | Cluster | Background service | Monitoring |
| Pagination |  |  | Backup |
| Webhook |  |  |  |
| WebSocket |  |  |  |
| Microservices |  |  |  |

Each one takes about a minute and a half.

The episodes are written in English and Turkish. The other eight languages are AI translations that still need a native reader. If something sounds wrong, [please fix it](CONTRIBUTING.md#translate).

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

`npm run check` runs the linter, the tests and a production build.

## How it works

The whole picture is a function of one number: the time in seconds. `<Scene time={42} />` always draws the same frame. That is why you can pause, rewind, change the speed, or test any moment of an episode.

While the voice plays, the sound file keeps the time, so the picture and the words cannot drift apart.

```
src/engine/     the timeline: cues, chapters, easing
src/shop/       the pizza shop: people, kitchen, storefront, pizza, charts
src/episodes/   one folder per concept, plus the catalog
src/locales/    the other eight languages, one file per episode
src/nav/        the topic list and its icons
src/player/     play, pause, seek, captions, voice
src/sound/      the sound effects, made in code
public/voice/   one English sound file per episode
tools/voice/    makes those files from the scripts
worker/         sends the sound files on Cloudflare
```

## The voice

`npm run voice` reads the English lines from the scripts and makes the sound files on your own computer. It needs [uv](https://docs.astral.sh/uv/) and ffmpeg. The first run downloads the model, about 330 MB. After that, only changed lines are made again.

The voice is `af_heart` from [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). It is a computer voice.

## Deploy

The site is at [pizzaengineering.cihataykas.com](https://pizzaengineering.cihataykas.com), on Cloudflare. Every pull request that is merged into `main` goes online by itself: the **Release** workflow works out the next version, runs all checks, deploys, looks at the live site and then makes a GitHub release. Nobody can push to `main` directly.

The version comes from the title of the pull request: `feat: …` raises the middle number, `feat!: …` the first one, and everything else the last one.

The workflow needs two repository secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

## Search engines and shared links

`npm run build` writes a page for every topic in every language (`src/pages.ts`), with its own title, description and text, plus a sitemap. The picture for shared links is `public/social.png`, drawn by `/social.html`.

## Numbers

[Cloudflare Web Analytics](https://dash.cloudflare.com/?to=/:account/web-analytics) shows visits: from where, on which device, and which pages. Cloudflare adds it to the site by itself.

The site also counts what people do: `videos` (went on from the welcome page), `play`, `finish`, `github` and `x`. Each count holds the episode, the language and the country, and nothing about the person. They are in the Analytics Engine dataset `pizza_engineering`, and a chart of them can be added on the Metrics tab of the Worker:

```sql
SELECT blob2 AS episode, blob1 AS what, SUM(_sample_interval) AS times
FROM pizza_engineering
WHERE timestamp > NOW() - INTERVAL '30' DAY AND blob1 IN ('play', 'finish')
GROUP BY episode, what
ORDER BY times DESC
```

To put your own copy online, change the name and the address in `wrangler.jsonc` and in the last step of `.github/workflows/release.yml`.

## Add an episode

Read [CONTRIBUTING.md](CONTRIBUTING.md). You need one folder and one line in the catalog.

## License

Free for learning and teaching, not for commercial use. Code is under the [PolyForm Noncommercial License 1.0.0](LICENSE). Scripts, voice files and drawings are under [CC BY-NC-SA 4.0](LICENSE-CONTENT.md).

Made by Cihat, [@cihataykas on X](https://x.com/cihataykas).
