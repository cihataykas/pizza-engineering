import type { Text } from '../engine/timeline'
import { agent } from './ai-engineering/agent'
import { contextWindow } from './ai-engineering/context-window'
import { embedding } from './ai-engineering/embedding'
import { evals } from './ai-engineering/evals'
import { fineTuning } from './ai-engineering/fine-tuning'
import { hallucination } from './ai-engineering/hallucination'
import { llm } from './ai-engineering/llm'
import { mcp } from './ai-engineering/mcp'
import { promptEngineering } from './ai-engineering/prompt-engineering'
import { promptInjection } from './ai-engineering/prompt-injection'
import { rag } from './ai-engineering/rag'
import { structuredOutput } from './ai-engineering/structured-output'
import { token } from './ai-engineering/token'
import { toolUse } from './ai-engineering/tool-use'
import { algorithm } from './algorithms/algorithm'
import { bfs } from './algorithms/bfs'
import { bigO } from './algorithms/big-o'
import { binarySearch } from './algorithms/binary-search'
import { bubbleSort } from './algorithms/bubble-sort'
import { dfs } from './algorithms/dfs'
import { dijkstra } from './algorithms/dijkstra'
import { dynamicProgramming } from './algorithms/dynamic-programming'
import { greedy } from './algorithms/greedy'
import { mergeSort } from './algorithms/merge-sort'
import { quicksort } from './algorithms/quicksort'
import { recursion } from './algorithms/recursion'
import { slidingWindow } from './algorithms/sliding-window'
import { twoPointers } from './algorithms/two-pointers'
import { activity } from './android/activity'
import { appBundle } from './android/app-bundle'
import { configurationChange } from './android/configuration-change'
import { coroutines } from './android/coroutines'
import { flow } from './android/flow'
import { intent } from './android/intent'
import { jetpackCompose } from './android/jetpack-compose'
import { room } from './android/room'
import { viewModel } from './android/view-model'
import { workmanager } from './android/workmanager'
import { api } from './backend/api'
import { authentication } from './backend/authentication'
import { cache } from './backend/cache'
import { concurrency } from './backend/concurrency'
import { database } from './backend/database'
import { idempotency } from './backend/idempotency'
import { microservices } from './backend/microservices'
import { pagination } from './backend/pagination'
import { queue } from './backend/queue'
import { raceCondition } from './backend/race-condition'
import { rateLimiting } from './backend/rate-limiting'
import { transaction } from './backend/transaction'
import { webhook } from './backend/webhook'
import { websocket } from './backend/websocket'
import { abTesting } from './data-science/ab-testing'
import { clustering } from './data-science/clustering'
import { correlationCausation } from './data-science/correlation-causation'
import { dataCleaning } from './data-science/data-cleaning'
import { dataDrift } from './data-science/data-drift'
import { decisionTree } from './data-science/decision-tree'
import { featuresLabels } from './data-science/features-labels'
import { gradientDescent } from './data-science/gradient-descent'
import { meanMedian } from './data-science/mean-median'
import { neuralNetwork } from './data-science/neural-network'
import { overfitting } from './data-science/overfitting'
import { precisionRecall } from './data-science/precision-recall'
import { regression } from './data-science/regression'
import { trainTestSplit } from './data-science/train-test-split'
import { arrayLinkedList } from './data-structures/array-linked-list'
import { balancedTree } from './data-structures/balanced-tree'
import { binarySearchTree } from './data-structures/binary-search-tree'
import { bloomFilter } from './data-structures/bloom-filter'
import { dynamicArray } from './data-structures/dynamic-array'
import { graph } from './data-structures/graph'
import { hashMap } from './data-structures/hash-map'
import { heap } from './data-structures/heap'
import { lruCache } from './data-structures/lru-cache'
import { set } from './data-structures/set'
import { stackQueue } from './data-structures/stack-queue'
import { tree } from './data-structures/tree'
import { trie } from './data-structures/trie'
import { autoscaling } from './devops/autoscaling'
import { backup } from './devops/backup'
import { canaryRollback } from './devops/canary-rollback'
import { cdn } from './devops/cdn'
import { ciCd } from './devops/ci-cd'
import { container } from './devops/container'
import { dns } from './devops/dns'
import { infrastructureAsCode } from './devops/infrastructure-as-code'
import { loadBalancer } from './devops/load-balancer'
import { monitoring } from './devops/monitoring'
import { secrets } from './devops/secrets'
import { backgroundService } from './dotnet/background-service'
import { clrJit } from './dotnet/clr-jit'
import { efCore } from './dotnet/ef-core'
import { garbageCollection } from './dotnet/garbage-collection'
import { linq } from './dotnet/linq'
import { migrations } from './dotnet/migrations'
import { requestPipeline } from './dotnet/request-pipeline'
import { serviceLifetimes } from './dotnet/service-lifetimes'
import { taskAsyncAwait } from './dotnet/task-async-await'
import { valueReferenceTypes } from './dotnet/value-reference-types'
import { accessibility } from './frontend/accessibility'
import { asyncData } from './frontend/async-data'
import { bundlers } from './frontend/bundlers'
import { component } from './frontend/component'
import { contentSecurityPolicy } from './frontend/content-security-policy'
import { csrf } from './frontend/csrf'
import { event } from './frontend/event'
import { formValidation } from './frontend/form-validation'
import { infiniteLoading } from './frontend/infinite-loading'
import { lazyLoading } from './frontend/lazy-loading'
import { performanceProfiling } from './frontend/performance-profiling'
import { props } from './frontend/props'
import { rendering } from './frontend/rendering'
import { responsiveDesign } from './frontend/responsive-design'
import { routing } from './frontend/routing'
import { state } from './frontend/state'
import { virtualScrolling } from './frontend/virtual-scrolling'
import { xss } from './frontend/xss'
import { cookiesSessions } from './internet/cookies-sessions'
import { http } from './internet/http'
import { http2Http3 } from './internet/http2-http3'
import { httpsCertificates } from './internet/https-certificates'
import { ipAddress } from './internet/ip-address'
import { latencyBandwidth } from './internet/latency-bandwidth'
import { nat } from './internet/nat'
import { packet } from './internet/packet'
import { port } from './internet/port'
import { routingBgp } from './internet/routing-bgp'
import { sslTls } from './internet/ssl-tls'
import { tcp } from './internet/tcp'
import { udp } from './internet/udp'
import { underseaCables } from './internet/undersea-cables'
import { urlToPage } from './internet/url-to-page'
import { autoLayout } from './ios/auto-layout'
import { backgroundTasks } from './ios/background-tasks'
import { codeSigning } from './ios/code-signing-testflight'
import { keychain } from './ios/keychain'
import { mainThread } from './ios/main-thread'
import { observable } from './ios/observable'
import { stateBinding } from './ios/state-binding'
import { swiftData } from './ios/swiftdata'
import { swiftui } from './ios/swiftui'
import { viewController } from './ios/view-controller'
import { arrowFunctions } from './javascript/arrow-functions'
import { asyncGenerators } from './javascript/async-generators'
import { errorTypes } from './javascript/error-types'
import { generators } from './javascript/generators'
import { memoryLeaks } from './javascript/memory-leaks'
import { promiseMethods } from './javascript/promise-methods'
import { strictMode } from './javascript/strict-mode'
import { areaScaling } from './math/area-scaling'
import { bayes } from './math/bayes'
import { bezierCurves } from './math/bezier-curves'
import { binary } from './math/binary'
import { birthdayParadox } from './math/birthday-paradox'
import { booleanLogic } from './math/boolean-logic'
import { combinatorics } from './math/combinatorics'
import { coordinates } from './math/coordinates'
import { derivative } from './math/derivative'
import { exponentialGrowth } from './math/exponential-growth'
import { floatingPoint } from './math/floating-point'
import { fourierTransform } from './math/fourier-transform'
import { functionConcept } from './math/function'
import { integral } from './math/integral'
import { limit } from './math/limit'
import { linearFunction } from './math/linear-function'
import { littlesLaw } from './math/littles-law'
import { logarithm } from './math/logarithm'
import { matrix } from './math/matrix'
import { modulo } from './math/modulo'
import { percentiles } from './math/percentiles'
import { primeNumbers } from './math/prime-numbers'
import { probability } from './math/probability'
import { pythagoras } from './math/pythagoras'
import { sineCosine } from './math/sine-cosine'
import { triangles } from './math/triangles'
import { vectors } from './math/vectors'
import { appLifecycle } from './mobile/app-lifecycle'
import { appRelease } from './mobile/app-release'
import { nativeCrossPlatform } from './mobile/native-cross-platform'
import { navigationStack } from './mobile/navigation-stack'
import { offlineFirst } from './mobile/offline-first'
import { permissions } from './mobile/permissions'
import { pushNotification } from './mobile/push-notification'
import { viewRecycling } from './mobile/view-recycling'
import { backpressure } from './nodejs/backpressure'
import { blockingEventLoop } from './nodejs/blocking-event-loop'
import { cluster } from './nodejs/cluster'
import { eventLoop } from './nodejs/event-loop'
import { middleware } from './nodejs/middleware'
import { modulesNpm } from './nodejs/modules-npm'
import { nonBlockingIo } from './nodejs/non-blocking-io'
import { promiseAsyncAwait } from './nodejs/promise-async-await'
import { streams } from './nodejs/streams'
import { workerThreads } from './nodejs/worker-threads'
import { context } from './react/context'
import { hooks } from './react/hooks'
import { jsx } from './react/jsx'
import { keys } from './react/keys'
import { liftingStateUp } from './react/lifting-state-up'
import { memoization } from './react/memoization'
import { renderCommit } from './react/render-commit'
import { serverComponents } from './react/server-components'
import { useEffect } from './react/use-effect'
import { virtualDom } from './react/virtual-dom'
import { abstraction } from './software-engineering/abstraction'
import { couplingCohesion } from './software-engineering/coupling-cohesion'
import { debugging } from './software-engineering/debugging'
import { dependencyInjection } from './software-engineering/dependency-injection'
import { technicalDebt } from './software-engineering/technical-debt'
import { testing } from './software-engineering/testing'
import { versionControl } from './software-engineering/version-control'
import { actors } from './swift/actors'
import { arc } from './swift/arc'
import { asyncAwaitTasks } from './swift/async-await-tasks'
import { closures } from './swift/closures'
import { enumsPatternMatching } from './swift/enums-pattern-matching'
import { generics } from './swift/generics'
import { optionals } from './swift/optionals'
import { protocols } from './swift/protocols'
import { retainCycle } from './swift/retain-cycle'
import { structVsClass } from './swift/struct-vs-class'
import type { Episode } from './types'

export interface Concept {
  slug: string
  /** Engineering terms stay in English in every language. */
  title: string
  /** The question a curious person would ask in the pizza shop. */
  question: Text
  /** Missing until someone builds it. */
  episode?: Episode
}

export interface Category {
  slug: string
  title: string
  concepts: Concept[]
}

/** The order is the order people should watch them in. */
export const catalog: Category[] = [
  {
    slug: 'algorithms',
    title: 'Algorithms',
    concepts: [
      { slug: 'algorithm', title: 'Algorithm', question: { en: 'How do two cooks bake the same pizza?', tr: 'İki aşçı aynı pizzayı nasıl yapar?' }, episode: algorithm },
      { slug: 'big-o', title: 'Big O', question: { en: 'What if 10 guests become 1,000?', tr: '10 müşteri 1.000 olursa ne olur?' }, episode: bigO },
      { slug: 'binary-search', title: 'Binary search', question: { en: 'How do you find a name in ten looks?', tr: 'On bakışta bir isim nasıl bulunur?' }, episode: binarySearch },
      { slug: 'recursion', title: 'Recursion', question: { en: 'What is inside the box in the box?', tr: 'Kutunun içindeki kutuda ne var?' }, episode: recursion },
      { slug: 'bubble-sort', title: 'Bubble sort', question: { en: 'Can you sort a row two pizzas at a time?', tr: 'Hep iki pizzaya bakarak sıra düzelir mi?' }, episode: bubbleSort },
      { slug: 'merge-sort', title: 'Merge sort', question: { en: 'How do two sorted rows become one?', tr: 'İki sıralı dizi nasıl tek olur?' }, episode: mergeSort },
      { slug: 'quicksort', title: 'Quicksort', question: { en: 'What if one bottle splits all the others?', tr: 'Tek bir şişe ötekileri ikiye ayırsa?' }, episode: quicksort },
      { slug: 'two-pointers', title: 'Two pointers', question: { en: 'Which two things cost exactly this much?', tr: 'Hangi ikisi tam bu kadar tutar?' }, episode: twoPointers },
      { slug: 'sliding-window', title: 'Sliding window', question: { en: 'Which hours in a row are the busiest?', tr: 'Art arda en yoğun saatler hangileri?' }, episode: slidingWindow },
      { slug: 'bfs', title: 'BFS', question: { en: 'How do you visit the nearest houses first?', tr: 'Önce en yakın evlere nasıl gidilir?' }, episode: bfs },
      { slug: 'dfs', title: 'DFS', question: { en: 'How do you search a dark cellar without getting lost?', tr: 'Karanlık mahzen kaybolmadan nasıl aranır?' }, episode: dfs },
      { slug: 'dijkstra', title: 'Dijkstra’s algorithm', question: { en: 'Which way brings the pizza there fastest?', tr: 'Pizza hangi yoldan en hızlı varır?' }, episode: dijkstra },
      { slug: 'greedy', title: 'Greedy algorithm', question: { en: 'Is the largest coin always the best start?', tr: 'En büyük parayla başlamak hep en iyisi mi?' }, episode: greedy },
      { slug: 'dynamic-programming', title: 'Dynamic programming', question: { en: 'Why answer the same question twice?', tr: 'Aynı soruyu neden iki kez cevaplayalım?' }, episode: dynamicProgramming },
    ],
  },
  {
    slug: 'data-structures',
    title: 'Data Structures',
    concepts: [
      { slug: 'array-linked-list', title: 'Array & linked list', question: { en: 'Numbered shelf or a chain of boxes?', tr: 'Numaralı raf mı, zincir gibi kutular mı?' }, episode: arrayLinkedList },
      { slug: 'stack-queue', title: 'Stack & queue', question: { en: 'Who goes first, the first or the last?', tr: 'Önce ilk gelen mi, son gelen mi?' }, episode: stackQueue },
      { slug: 'hash-map', title: 'Hash map', question: { en: 'How do you find one coat in 500?', tr: '500 palto içinden biri nasıl bulunur?' }, episode: hashMap },
      { slug: 'dynamic-array', title: 'Dynamic array', question: { en: 'What if the counter is full?', tr: 'Tezgâh dolunca ne yaparız?' }, episode: dynamicArray },
      { slug: 'set', title: 'Set', question: { en: 'How do we never buy cheese twice?', tr: 'Peyniri iki kez almamak için ne yapmalı?' }, episode: set },
      { slug: 'tree', title: 'Tree', question: { en: 'How do you find the lemonade in three looks?', tr: 'Limonata üç bakışta nasıl bulunur?' }, episode: tree },
      { slug: 'binary-search-tree', title: 'Binary search tree', question: { en: 'Left or right: where does order 60 hang?', tr: 'Sağda mı, solda mı: 60 numara nerede asılı?' }, episode: binarySearchTree },
      { slug: 'balanced-tree', title: 'Balanced tree', question: { en: 'What if all the lanterns hang on one side?', tr: 'Bütün fenerler bir yana asılırsa ne olur?' }, episode: balancedTree },
      { slug: 'heap', title: 'Heap & priority queue', question: { en: 'Which pizza goes into the oven next?', tr: 'Fırına sıradaki hangi pizza girer?' }, episode: heap },
      { slug: 'trie', title: 'Trie', question: { en: 'How does the phone guess the name from three letters?', tr: 'Telefon üç harften ismi nasıl bulur?' }, episode: trie },
      { slug: 'graph', title: 'Graph', question: { en: 'How many ways lead to Zoe?', tr: 'Zoe’ye kaç yol gider?' }, episode: graph },
      { slug: 'lru-cache', title: 'LRU cache', question: { en: 'Which jar goes back to the cellar?', tr: 'Hangi kavanoz mahzene geri döner?' }, episode: lruCache },
      { slug: 'bloom-filter', title: 'Bloom filter', question: { en: 'Was this guest here before?', tr: 'Bu müşteri daha önce geldi mi?' }, episode: bloomFilter },
    ],
  },
  {
    slug: 'math',
    title: 'Math',
    concepts: [
      { slug: 'binary', title: 'Binary', question: { en: 'How do two signs make every number?', tr: 'İki işaret bütün sayıları nasıl yazar?' }, episode: binary },
      { slug: 'floating-point', title: 'Floating point', question: { en: 'Why is 0.1 plus 0.2 not exactly 0.3?', tr: '0,1 artı 0,2 neden tam 0,3 etmez?' }, episode: floatingPoint },
      { slug: 'boolean-logic', title: 'Boolean logic', question: { en: 'Which pizza fits the wish exactly?', tr: 'Hangi pizza isteğe tam uyar?' }, episode: booleanLogic },
      { slug: 'modulo', title: 'Modulo', question: { en: 'Who takes order number 14?', tr: '14 numaralı siparişi kim götürür?' }, episode: modulo },
      { slug: 'prime-numbers', title: 'Prime numbers', question: { en: 'Why do 13 pizzas only fit in one long row?', tr: '13 pizza neden yalnızca tek uzun sıraya sığar?' }, episode: primeNumbers },
      { slug: 'function', title: 'Function', question: { en: 'Why does the machine never have a bad day?', tr: 'Makinenin neden hiç kötü günü olmaz?' }, episode: functionConcept },
      { slug: 'linear-function', title: 'Linear function', question: { en: 'What will seven pizzas cost?', tr: 'Yedi pizza ne tutar?' }, episode: linearFunction },
      { slug: 'exponential-growth', title: 'Exponential growth', question: { en: 'How does one guest become a thousand?', tr: 'Bir müşteri nasıl bin müşteri olur?' }, episode: exponentialGrowth },
      { slug: 'logarithm', title: 'Logarithm', question: { en: 'How many rounds find the best of a million pizzas?', tr: 'Bir milyon pizzanın en iyisi kaç turda bulunur?' }, episode: logarithm },
      { slug: 'coordinates', title: 'Coordinates', question: { en: 'Which table is the one by the plant?', tr: 'Bitkinin yanındaki masa hangisi?' }, episode: coordinates },
      { slug: 'pythagoras', title: 'Pythagorean theorem', question: { en: 'How far is the house straight across?', tr: 'Ev düz çizgiyle ne kadar uzakta?' }, episode: pythagoras },
      { slug: 'area-scaling', title: 'Area & scaling', question: { en: 'One big pizza or two small ones?', tr: 'Bir büyük pizza mı, iki küçük mü?' }, episode: areaScaling },
      { slug: 'triangles', title: 'Triangles', question: { en: 'How many tiles does a crooked terrace need?', tr: 'Yamuk terasa kaç karo gerekir?' }, episode: triangles },
      { slug: 'sine-cosine', title: 'Sine & cosine', question: { en: 'Where is the olive when the pizza turns?', tr: 'Pizza dönünce zeytin nerede?' }, episode: sineCosine },
      { slug: 'vectors', title: 'Vectors', question: { en: 'Where does the wind push the drone?', tr: 'Rüzgâr drone’u nereye iter?' }, episode: vectors },
      { slug: 'matrix', title: 'Matrix', question: { en: 'How do you turn a whole sign at once?', tr: 'Koca tabela bir seferde nasıl döner?' }, episode: matrix },
      { slug: 'bezier-curves', title: 'Bézier curves', question: { en: 'How do you describe a soft bend?', tr: 'Yumuşak bir viraj nasıl anlatılır?' }, episode: bezierCurves },
      { slug: 'fourier-transform', title: 'Fourier transform', question: { en: 'Which machine makes the noise?', tr: 'Gürültüyü hangi makine yapıyor?' }, episode: fourierTransform },
      { slug: 'limit', title: 'Limit', question: { en: 'If you always take half, does the pizza ever end?', tr: 'Hep yarısını alırsan pizza biter mi?' }, episode: limit },
      { slug: 'derivative', title: 'Derivative', question: { en: 'How fast is the scooter right now?', tr: 'Scooter tam şu anda ne kadar hızlı?' }, episode: derivative },
      { slug: 'integral', title: 'Integral', question: { en: 'How much water is in the pot?', tr: 'Tencerede ne kadar su var?' }, episode: integral },
      { slug: 'combinatorics', title: 'Combinatorics', question: { en: 'How many different pizzas can we make?', tr: 'Kaç farklı pizza yapabiliriz?' }, episode: combinatorics },
      { slug: 'probability', title: 'Probability', question: { en: 'Can both ovens break on the same day?', tr: 'İki fırın aynı gün bozulur mu?' }, episode: probability },
      { slug: 'birthday-paradox', title: 'Birthday paradox', question: { en: 'Do two guests have the same birthday?', tr: 'İki müşterinin doğum günü aynı mı?' }, episode: birthdayParadox },
      { slug: 'bayes', title: 'Bayes’ theorem', question: { en: 'Is the message about a free oven spam?', tr: 'Bedava fırın mesajı spam mı?' }, episode: bayes },
      { slug: 'percentiles', title: 'Percentiles', question: { en: 'Who does the average hide?', tr: 'Ortalama kimi saklıyor?' }, episode: percentiles },
      { slug: 'littles-law', title: 'Little’s law', question: { en: 'How many pizzas must fit into the oven?', tr: 'Fırına kaç pizza sığmalı?' }, episode: littlesLaw },
    ],
  },
  {
    slug: 'software-engineering',
    title: 'Software Engineering',
    concepts: [
      { slug: 'abstraction', title: 'Abstraction', question: { en: 'Must you know how the oven works?', tr: 'Fırının içini bilmen gerekir mi?' }, episode: abstraction },
      { slug: 'coupling-cohesion', title: 'Coupling & cohesion', question: { en: 'Why does one drawer open them all?', tr: 'Neden bir çekmece hepsini açıyor?' }, episode: couplingCohesion },
      { slug: 'dependency-injection', title: 'Dependency injection', question: { en: 'Who brings the cook an oven?', tr: 'Aşçıya fırını kim getirir?' }, episode: dependencyInjection },
      { slug: 'testing', title: 'Testing', question: { en: 'Taste the dough, or the whole pizza?', tr: 'Hamuru mu tatmalı, bütün pizzayı mı?' }, episode: testing },
      { slug: 'version-control', title: 'Git & version control', question: { en: 'What if two cooks change one recipe?', tr: 'İki aşçı aynı tarifi değiştirirse?' }, episode: versionControl },
      { slug: 'debugging', title: 'Debugging', question: { en: 'Why is the pizza burnt?', tr: 'Pizza neden yandı?' }, episode: debugging },
      { slug: 'technical-debt', title: 'Technical debt', question: { en: 'Can the dishes wait until tomorrow?', tr: 'Bulaşık yarına kalsa olur mu?' }, episode: technicalDebt },
    ],
  },
  {
    slug: 'internet',
    title: 'Internet',
    concepts: [
      { slug: 'url-to-page', title: 'From URL to page', question: { en: 'What happens when you type an address?', tr: 'Adres yazınca neler oluyor?' }, episode: urlToPage },
      { slug: 'packet', title: 'Packet', question: { en: 'Why does one pizza travel in six boxes?', tr: 'Bir pizza neden altı kutuda gider?' }, episode: packet },
      { slug: 'ip-address', title: 'IP address', question: { en: 'How does a box find one house in the whole world?', tr: 'Kutu koca dünyada tek bir evi nasıl bulur?' }, episode: ipAddress },
      { slug: 'port', title: 'Port', question: { en: 'Which door is the right one?', tr: 'Doğru kapı hangisi?' }, episode: port },
      { slug: 'nat', title: 'NAT', question: { en: 'How do three people share one address?', tr: 'Üç kişi tek adresi nasıl paylaşır?' }, episode: nat },
      { slug: 'routing-bgp', title: 'Routing & BGP', question: { en: 'Who knows the whole way?', tr: 'Bütün yolu kim biliyor?' }, episode: routingBgp },
      { slug: 'undersea-cables', title: 'Undersea cables', question: { en: 'How does the menu cross the ocean?', tr: 'Menü okyanusu nasıl geçer?' }, episode: underseaCables },
      { slug: 'latency-bandwidth', title: 'Latency & bandwidth', question: { en: 'Fast scooter or big truck?', tr: 'Hızlı scooter mı, büyük kamyon mu?' }, episode: latencyBandwidth },
      { slug: 'tcp', title: 'TCP', question: { en: 'What if box 3 gets lost?', tr: '3 numaralı kutu kaybolursa?' }, episode: tcp },
      { slug: 'udp', title: 'UDP', question: { en: 'What if waiting is worse than losing?', tr: 'Beklemek kaybetmekten kötüyse?' }, episode: udp },
      { slug: 'http', title: 'HTTP', question: { en: 'What is written on the order slip?', tr: 'Sipariş fişinde ne yazıyor?' }, episode: http },
      { slug: 'ssl-tls', title: 'SSL & TLS', question: { en: 'How do two strangers share a secret?', tr: 'İki yabancı bir sırrı nasıl paylaşır?' }, episode: sslTls },
      { slug: 'https-certificates', title: 'HTTPS & certificates', question: { en: 'Is this really our shop?', tr: 'Burası gerçekten bizim dükkân mı?' }, episode: httpsCertificates },
      { slug: 'cookies-sessions', title: 'Cookies & sessions', question: { en: 'How does the shop know you again?', tr: 'Dükkân seni nasıl hatırlıyor?' }, episode: cookiesSessions },
      { slug: 'http2-http3', title: 'HTTP/2 & HTTP/3', question: { en: 'Why wait behind one big order?', tr: 'Neden büyük siparişin arkasında bekleyelim?' }, episode: http2Http3 },
    ],
  },
  {
    slug: 'javascript',
    title: 'JavaScript',
    concepts: [
      { slug: 'arrow-functions', title: 'Arrow functions & this', question: { en: 'Whose counter is “my counter”?', tr: '“Benim tezgâhım” kimin tezgâhı?' }, episode: arrowFunctions },
      { slug: 'strict-mode', title: 'Strict mode', question: { en: 'What if the kitchen hides your mistakes?', tr: 'Mutfak hatanı senden saklarsa?' }, episode: strictMode },
      { slug: 'error-types', title: 'Error types', question: { en: 'What exactly went wrong?', tr: 'Tam olarak ne ters gitti?' }, episode: errorTypes },
      { slug: 'promise-methods', title: 'Promise methods', question: { en: 'Wait for all of them, or only for the first?', tr: 'Hepsini mi bekleyelim, ilkini mi?' }, episode: promiseMethods },
      { slug: 'generators', title: 'Generators', question: { en: 'Must we write all the numbers in the morning?', tr: 'Bütün numaraları sabahtan mı yazalım?' }, episode: generators },
      { slug: 'async-generators', title: 'Async generators', question: { en: 'What if every crate takes ten minutes?', tr: 'Her kasa on dakika sürüyorsa?' }, episode: asyncGenerators },
      { slug: 'memory-leaks', title: 'Memory leaks', question: { en: 'Why is the shop full of old things?', tr: 'Dükkân neden eski eşyayla dolu?' }, episode: memoryLeaks },
    ],
  },
  {
    slug: 'frontend',
    title: 'Frontend',
    concepts: [
      { slug: 'component', title: 'Component', question: { en: 'Why draw the menu card only once?', tr: 'Menü kartını neden bir kez çizeriz?' }, episode: component },
      { slug: 'props', title: 'Props', question: { en: 'How can one stencil make every card?', tr: 'Tek kalıptan bütün kartlar nasıl çıkar?' }, episode: props },
      { slug: 'state', title: 'State', question: { en: 'How does the sign know we are out of olives?', tr: 'Tabela zeytinin bittiğini nereden bilir?' }, episode: state },
      { slug: 'event', title: 'Event', question: { en: 'How does the waiter know someone is at the door?', tr: 'Garson kapıya birinin geldiğini nasıl anlar?' }, episode: event },
      { slug: 'rendering', title: 'Rendering', question: { en: 'Must we repaint the whole window?', tr: 'Bütün vitrini baştan mı boyamalıyız?' }, episode: rendering },
      { slug: 'form-validation', title: 'Form validation', question: { en: 'Who catches the mistake on the order slip?', tr: 'Sipariş fişindeki hatayı kim yakalar?' }, episode: formValidation },
      { slug: 'routing', title: 'Routing', question: { en: 'Which address opens which page?', tr: 'Hangi adres hangi sayfayı açar?' }, episode: routing },
      { slug: 'responsive-design', title: 'Responsive design', question: { en: 'Can one menu fit every table?', tr: 'Tek menü her masaya sığar mı?' }, episode: responsiveDesign },
      { slug: 'accessibility', title: 'Accessibility', question: { en: 'How do you order without seeing the menu?', tr: 'Menüyü görmeden nasıl sipariş verirsin?' }, episode: accessibility },
      { slug: 'async-data', title: 'Async data', question: { en: 'What do guests see while they wait?', tr: 'Müşteri beklerken ne görür?' }, episode: asyncData },
      { slug: 'lazy-loading', title: 'Lazy loading', question: { en: 'Must we bring every menu before we open?', tr: 'Açılmadan önce bütün menüleri taşımalı mıyız?' }, episode: lazyLoading },
      { slug: 'infinite-loading', title: 'Infinite loading', question: { en: 'When do we bring the next ten pizzas?', tr: 'Sonraki on pizzayı ne zaman getirelim?' }, episode: infiniteLoading },
      { slug: 'virtual-scrolling', title: 'Virtual scrolling', question: { en: 'Must we hang all 10,000 cards?', tr: '10.000 kartın hepsini asmak zorunda mıyız?' }, episode: virtualScrolling },
      { slug: 'performance-profiling', title: 'Performance profiling', question: { en: 'Where do the 20 minutes go?', tr: '20 dakika nereye gidiyor?' }, episode: performanceProfiling },
      { slug: 'bundlers', title: 'Vite & Webpack', question: { en: 'Who packs 300 jars into a few boxes?', tr: '300 kavanozu birkaç kutuya kim koyar?' }, episode: bundlers },
      { slug: 'xss', title: 'XSS', question: { en: 'What if a note on the wall gives orders?', tr: 'Duvardaki not emir verirse?' }, episode: xss },
      { slug: 'csrf', title: 'CSRF', question: { en: 'Who really sent this order?', tr: 'Bu siparişi gerçekte kim verdi?' }, episode: csrf },
      { slug: 'content-security-policy', title: 'Content Security Policy', question: { en: 'Who may work in our kitchen?', tr: 'Mutfağımızda kim çalışabilir?' }, episode: contentSecurityPolicy },
    ],
  },
  {
    slug: 'react',
    title: 'React',
    concepts: [
      { slug: 'jsx', title: 'JSX', question: { en: 'How does a note become a real pizza?', tr: 'Fişteki yazı nasıl gerçek pizzaya dönüşür?' }, episode: jsx },
      { slug: 'render-commit', title: 'Render & commit', question: { en: 'Why plan first, and change the window later?', tr: 'Neden önce plan yapıp vitrini sonra değiştiririz?' }, episode: renderCommit },
      { slug: 'virtual-dom', title: 'Virtual DOM', question: { en: 'Why draw on paper before we touch the window?', tr: 'Vitrine dokunmadan önce neden kâğıda çizeriz?' }, episode: virtualDom },
      { slug: 'keys', title: 'Keys', question: { en: 'Whose note is it when the line moves?', tr: 'Sıra kayınca hangi not kimindi?' }, episode: keys },
      { slug: 'hooks', title: 'Hooks', question: { en: 'How does a cook who forgets everything remember a number?', tr: 'Her şeyi unutan aşçı bir sayıyı nasıl hatırlar?' }, episode: hooks },
      { slug: 'use-effect', title: 'useEffect', question: { en: 'Who turns the radio on, and who turns it off?', tr: 'Radyoyu kim açar, kim kapatır?' }, episode: useEffect },
      { slug: 'lifting-state-up', title: 'Lifting state up', question: { en: 'How do two waiters know the same number?', tr: 'İki garson aynı sayıyı nasıl bilir?' }, episode: liftingStateUp },
      { slug: 'context', title: 'Context', question: { en: 'How does news reach the cook without passing every hand?', tr: 'Haber elden ele dolaşmadan aşçıya nasıl ulaşır?' }, episode: context },
      { slug: 'memoization', title: 'Memoization', question: { en: 'Why make it again if nothing changed?', tr: 'Hiçbir şey değişmediyse neden yeniden yapalım?' }, episode: memoization },
      { slug: 'server-components', title: 'Server Components', question: { en: 'Do we cook in the kitchen or at the table?', tr: 'Pizzayı mutfakta mı yapalım, masada mı?' }, episode: serverComponents },
    ],
  },
  {
    slug: 'mobile',
    title: 'Mobile',
    concepts: [
      { slug: 'native-cross-platform', title: 'Native vs cross-platform', question: { en: 'One truck for every road?', tr: 'Her yola aynı kamyon mu?' }, episode: nativeCrossPlatform },
      { slug: 'app-lifecycle', title: 'App lifecycle', question: { en: 'What happens when the shutter closes?', tr: 'Kepenk kapanınca ne olur?' }, episode: appLifecycle },
      { slug: 'navigation-stack', title: 'Navigation stack', question: { en: 'How do we get back to the menu?', tr: 'Menüye nasıl geri döneriz?' }, episode: navigationStack },
      { slug: 'view-recycling', title: 'View recycling', question: { en: 'Can six plates show a thousand pizzas?', tr: 'Altı tabak bin pizzaya yeter mi?' }, episode: viewRecycling },
      { slug: 'offline-first', title: 'Offline first', question: { en: 'What if the radio is cut?', tr: 'Telsiz kesilirse ne yaparız?' }, episode: offlineFirst },
      { slug: 'push-notification', title: 'Push notification', question: { en: 'Who tells you the pizza is ready?', tr: 'Pizzanın hazır olduğunu kim haber verir?' }, episode: pushNotification },
      { slug: 'permissions', title: 'Permissions', question: { en: 'May I come into the garden?', tr: 'Bahçeye girebilir miyim?' }, episode: permissions },
      { slug: 'app-release', title: 'App release', question: { en: 'Why do trucks have different menus?', tr: 'Neden her kamyonun menüsü farklı?' }, episode: appRelease },
    ],
  },
  {
    slug: 'swift',
    title: 'Swift',
    concepts: [
      { slug: 'optionals', title: 'Optionals', question: { en: 'Is there a pizza in the box or not?', tr: 'Kutunun içinde pizza var mı, yok mu?' }, episode: optionals },
      { slug: 'struct-vs-class', title: 'Struct vs class', question: { en: 'A menu for everyone, or one menu on the wall?', tr: 'Herkese ayrı menü mü, duvarda tek menü mü?' }, episode: structVsClass },
      { slug: 'enums-pattern-matching', title: 'Enums & pattern matching', question: { en: 'What states can an order be in?', tr: 'Bir sipariş hangi hâllerde olabilir?' }, episode: enumsPatternMatching },
      { slug: 'protocols', title: 'Protocols', question: { en: 'Who may call themselves a baker?', tr: 'Kim fırıncı sayılır?' }, episode: protocols },
      { slug: 'generics', title: 'Generics', question: { en: 'Can one box fit everything?', tr: 'Tek kutu her şeye uyar mı?' }, episode: generics },
      { slug: 'closures', title: 'Closures', question: { en: 'How do you carry a job in your pocket for later?', tr: 'Sonra yapılacak iş cepte nasıl taşınır?' }, episode: closures },
      { slug: 'arc', title: 'ARC', question: { en: 'Who turns the light off when the last one leaves?', tr: 'Son kişi kalkınca ışığı kim kapatır?' }, episode: arc },
      { slug: 'retain-cycle', title: 'Retain cycle', question: { en: 'What if two people wait for each other?', tr: 'İki kişi birbirini beklerse ne olur?' }, episode: retainCycle },
      { slug: 'async-await-tasks', title: 'async/await & tasks', question: { en: 'How do we start three jobs and wait for all?', tr: 'Üç işi birden başlatıp nasıl bekleriz?' }, episode: asyncAwaitTasks },
      { slug: 'actors', title: 'Actors', question: { en: 'Why does only one person go to the till at a time?', tr: 'Kasaya neden tek tek girilir?' }, episode: actors },
    ],
  },
  {
    slug: 'ios',
    title: 'iOS',
    concepts: [
      { slug: 'swiftui', title: 'SwiftUI', question: { en: 'Can a window build itself from a description?', tr: 'Vitrini tarif etsek kendi kurulur mu?' }, episode: swiftui },
      { slug: 'view-controller', title: 'UIKit & view controller', question: { en: 'Who is in charge of each room?', tr: 'Her salonun sorumlusu kim?' }, episode: viewController },
      { slug: 'state-binding', title: '@State & @Binding', question: { en: 'Whose number is it, and who may change it?', tr: 'Sayı kimin, kim değiştirebilir?' }, episode: stateBinding },
      { slug: 'observable', title: 'Observable', question: { en: 'Who hears it when the notebook changes?', tr: 'Defter değişince kim haber alır?' }, episode: observable },
      { slug: 'auto-layout', title: 'Auto Layout', question: { en: 'How do the tables fit in every room?', tr: 'Masalar her odaya nasıl sığar?' }, episode: autoLayout },
      { slug: 'main-thread', title: 'Main thread', question: { en: 'Why may only one person touch the window?', tr: 'Vitrine neden tek kişi dokunur?' }, episode: mainThread },
      { slug: 'swiftdata', title: 'SwiftData', question: { en: 'How does the phone remember the orders?', tr: 'Telefon siparişleri nasıl hatırlar?' }, episode: swiftData },
      { slug: 'keychain', title: 'Keychain', question: { en: 'Where does the key of the safe live?', tr: 'Kasanın anahtarı nerede durur?' }, episode: keychain },
      { slug: 'background-tasks', title: 'Background tasks', question: { en: 'How much can we do with the shutter down?', tr: 'Kepenk kapalıyken ne kadar iş yapabiliriz?' }, episode: backgroundTasks },
      { slug: 'code-signing-testflight', title: 'Code signing & TestFlight', question: { en: 'How do you know the pizza is really from us?', tr: 'Pizzanın bizden geldiği nereden belli?' }, episode: codeSigning },
    ],
  },
  {
    slug: 'android',
    title: 'Android',
    concepts: [
      { slug: 'activity', title: 'Activity', question: { en: 'Which room is the guest in?', tr: 'Müşteri hangi odada?' }, episode: activity },
      { slug: 'intent', title: 'Intent', question: { en: 'How do we ask another shop for help?', tr: 'Başka bir dükkândan nasıl iş isteriz?' }, episode: intent },
      { slug: 'jetpack-compose', title: 'Jetpack Compose', question: { en: 'Do we change one plate, or lay the whole table again?', tr: 'Değişen tabağı mı yenileriz, bütün masayı mı?' }, episode: jetpackCompose },
      { slug: 'configuration-change', title: 'Configuration change', question: { en: 'Why does everything vanish when the room turns?', tr: 'Oda dönünce masadakiler neden kaybolur?' }, episode: configurationChange },
      { slug: 'view-model', title: 'ViewModel', question: { en: 'Who keeps the notes while the room is rebuilt?', tr: 'Oda yeniden kurulurken notları kim tutar?' }, episode: viewModel },
      { slug: 'coroutines', title: 'Coroutines', question: { en: 'How does a cook leave a job half done and come back?', tr: 'Aşçı işi yarım bırakıp nasıl geri döner?' }, episode: coroutines },
      { slug: 'flow', title: 'Flow', question: { en: 'How does news travel on a belt?', tr: 'Haber bandın üstünde nasıl akar?' }, episode: flow },
      { slug: 'room', title: 'Room', question: { en: 'Which notebook keeps the orders on the phone?', tr: 'Siparişler telefonda hangi defterde durur?' }, episode: room },
      { slug: 'workmanager', title: 'WorkManager', question: { en: 'How is a job finished if the phone goes off?', tr: 'Telefon kapansa da iş nasıl biter?' }, episode: workmanager },
      { slug: 'app-bundle', title: 'Device fragmentation & App Bundle', question: { en: 'Do we send every phone the same box?', tr: 'Her telefona aynı kutuyu mu yollarız?' }, episode: appBundle },
    ],
  },
  {
    slug: 'backend',
    title: 'Backend',
    concepts: [
      { slug: 'api', title: 'API', question: { en: 'Why not walk into the kitchen yourself?', tr: 'Neden mutfağa kendimiz girmiyoruz?' }, episode: api },
      { slug: 'authentication', title: 'Authentication & authorization', question: { en: 'Who may open the safe?', tr: 'Kasayı kim açabilir?' }, episode: authentication },
      { slug: 'database', title: 'Database', question: { en: 'Where do we keep every order?', tr: 'Bütün siparişleri nerede saklarız?' }, episode: database },
      { slug: 'transaction', title: 'Transaction', question: { en: 'What if the oven breaks after you pay?', tr: 'Parayı ödedin ama fırın bozuldu, ne olacak?' }, episode: transaction },
      { slug: 'cache', title: 'Cache', question: { en: 'Why keep a few slices ready?', tr: 'Neden birkaç dilim hazır bekler?' }, episode: cache },
      { slug: 'concurrency', title: 'Concurrency', question: { en: 'How can one cook handle three orders?', tr: 'Tek aşçı üç siparişe nasıl yetişir?' }, episode: concurrency },
      { slug: 'race-condition', title: 'Race condition', question: { en: 'Who gets the last mozzarella?', tr: 'Son mozzarella kimin olacak?' }, episode: raceCondition },
      { slug: 'idempotency', title: 'Idempotency', question: { en: 'What if you order twice by mistake?', tr: 'Aynı siparişi iki kez yollarsan ne olur?' }, episode: idempotency },
      { slug: 'queue', title: 'Queue', question: { en: 'What if fifty orders arrive at once?', tr: 'Aynı anda elli sipariş gelirse ne olur?' }, episode: queue },
      { slug: 'rate-limiting', title: 'Rate limiting', question: { en: 'What if one guest orders a hundred pizzas?', tr: 'Bir müşteri yüz pizza isterse ne olur?' }, episode: rateLimiting },
      { slug: 'pagination', title: 'Pagination', question: { en: 'How do you read a book with a million orders?', tr: 'Bir milyon siparişlik defter nasıl okunur?' }, episode: pagination },
      { slug: 'webhook', title: 'Webhook', question: { en: 'Why keep asking if it is ready?', tr: 'Neden durmadan “Hazır mı?” diye soralım?' }, episode: webhook },
      { slug: 'websocket', title: 'WebSocket', question: { en: 'What if we never hang up the phone?', tr: 'Telefonu hiç kapatmasak ne olur?' }, episode: websocket },
      { slug: 'microservices', title: 'Microservices', question: { en: 'One big kitchen or many small ones?', tr: 'Tek büyük mutfak mı, birkaç küçük mutfak mı?' }, episode: microservices },
    ],
  },
  {
    slug: 'nodejs',
    title: 'Node.js',
    concepts: [
      { slug: 'event-loop', title: 'Event loop', question: { en: 'How does one waiter serve every table?', tr: 'Tek garson bütün masalara nasıl yetişir?' }, episode: eventLoop },
      { slug: 'non-blocking-io', title: 'Non-blocking I/O', question: { en: 'Why stand still while the oven bakes?', tr: 'Fırın pişirirken neden boş duralım?' }, episode: nonBlockingIo },
      { slug: 'promise-async-await', title: 'Callback, promise & async/await', question: { en: 'How do we keep the promise “I will call you”?', tr: '“Hazır olunca haber veririm” sözü nasıl tutulur?' }, episode: promiseAsyncAwait },
      { slug: 'blocking-event-loop', title: 'Blocking the event loop', question: { en: 'What if the waiter starts kneading dough?', tr: 'Garson hamur yoğurmaya başlarsa ne olur?' }, episode: blockingEventLoop },
      { slug: 'modules-npm', title: 'Modules & npm', question: { en: 'Do we make every sauce, or take a ready one?', tr: 'Her sosu kendimiz mi yapalım, hazır mı alalım?' }, episode: modulesNpm },
      { slug: 'middleware', title: 'Middleware', question: { en: 'Whose hands does an order pass before the kitchen?', tr: 'Sipariş mutfağa varmadan kimlerin elinden geçer?' }, episode: middleware },
      { slug: 'streams', title: 'Streams', question: { en: 'Carry the soup in a pot, or let it flow?', tr: 'Çorbayı kazanla mı taşıyalım, borudan mı akıtalım?' }, episode: streams },
      { slug: 'backpressure', title: 'Backpressure', question: { en: 'What if plates arrive faster than we can wash them?', tr: 'Tabaklar yıkadığımızdan hızlı gelirse ne olur?' }, episode: backpressure },
      { slug: 'worker-threads', title: 'Worker threads', question: { en: 'How do we send heavy work to the back room?', tr: 'Ağır işi arka odaya nasıl veririz?' }, episode: workerThreads },
      { slug: 'cluster', title: 'Cluster', question: { en: 'What if one waiter is not enough?', tr: 'Tek garson yetmeyince ne yaparız?' }, episode: cluster },
    ],
  },
  {
    slug: 'dotnet',
    title: '.NET',
    concepts: [
      { slug: 'clr-jit', title: 'CLR & JIT', question: { en: 'Who translates the recipe for this kitchen?', tr: 'Tarifi bu mutfağın diline kim çevirir?' }, episode: clrJit },
      { slug: 'garbage-collection', title: 'Garbage collection', question: { en: 'Who clears the empty plates?', tr: 'Boş tabakları kim toplar?' }, episode: garbageCollection },
      { slug: 'value-reference-types', title: 'Value & reference types', question: { en: 'A copy of the recipe, or its address?', tr: 'Tarifin kopyası mı, adresi mi?' }, episode: valueReferenceTypes },
      { slug: 'linq', title: 'LINQ', question: { en: 'How do we say “the cheap ones with cheese, in order”?', tr: '“Peynirli ve ucuz olanları sırala” nasıl denir?' }, episode: linq },
      { slug: 'task-async-await', title: 'Task & async/await', question: { en: 'How is a cook set free while waiting?', tr: 'Beklerken aşçı nasıl boşa çıkar?' }, episode: taskAsyncAwait },
      { slug: 'request-pipeline', title: 'Request pipeline', question: { en: 'Which doors does an order pass, and in which order?', tr: 'Sipariş hangi kapılardan, hangi sırayla geçer?' }, episode: requestPipeline },
      { slug: 'service-lifetimes', title: 'Service lifetimes', question: { en: 'One cutting board for all, or a new one per order?', tr: 'Kesme tahtası herkese bir tane mi, her siparişe yeni mi?' }, episode: serviceLifetimes },
      { slug: 'ef-core', title: 'Entity Framework Core', question: { en: 'Who talks to the notebook for us?', tr: 'Defterle bizim yerimize kim konuşur?' }, episode: efCore },
      { slug: 'migrations', title: 'Migrations', question: { en: 'How does the notebook get a new column?', tr: 'Deftere yeni sütun nasıl eklenir?' }, episode: migrations },
      { slug: 'background-service', title: 'Background service', question: { en: 'Who makes the dough while the shop is busy?', tr: 'Dükkân doluyken hamuru kim hazırlar?' }, episode: backgroundService },
    ],
  },
  {
    slug: 'devops',
    title: 'DevOps',
    concepts: [
      { slug: 'container', title: 'Container', question: { en: 'Can we pack the kitchen in a box?', tr: 'Mutfağı bir kutuya sığdırabilir miyiz?' }, episode: container },
      { slug: 'ci-cd', title: 'CI/CD', question: { en: 'Who tastes a new recipe first?', tr: 'Yeni tarifi önce kim tadar?' }, episode: ciCd },
      { slug: 'canary-rollback', title: 'Canary & rollback', question: { en: 'Who gets the new recipe first?', tr: 'Yeni tarif önce kime gider?' }, episode: canaryRollback },
      { slug: 'secrets', title: 'Secrets', question: { en: 'Where do we hide the sauce recipe?', tr: 'Gizli sos tarifini nereye saklarız?' }, episode: secrets },
      { slug: 'infrastructure-as-code', title: 'Infrastructure as code', question: { en: 'Can we build the same shop again?', tr: 'Aynı dükkânı yeniden kurabilir miyiz?' }, episode: infrastructureAsCode },
      { slug: 'dns', title: 'DNS', question: { en: 'How do you find the shop by name?', tr: 'Dükkânı adından nasıl bulursun?' }, episode: dns },
      { slug: 'cdn', title: 'CDN', question: { en: 'Why wait for a slice from far away?', tr: 'Uzaktaki dilimi neden bekleyelim?' }, episode: cdn },
      { slug: 'load-balancer', title: 'Load balancer', question: { en: 'Which counter should you go to?', tr: 'Hangi kasaya gitmelisin?' }, episode: loadBalancer },
      { slug: 'autoscaling', title: 'Autoscaling', question: { en: 'When do we open another counter?', tr: 'Yeni kasayı ne zaman açarız?' }, episode: autoscaling },
      { slug: 'monitoring', title: 'Monitoring', question: { en: 'How do we know the oven is too hot?', tr: 'Fırının fazla ısındığını nasıl anlarız?' }, episode: monitoring },
      { slug: 'backup', title: 'Backup', question: { en: 'What if the order book burns?', tr: 'Sipariş defteri yanarsa?' }, episode: backup },
    ],
  },
  {
    slug: 'data-science',
    title: 'Data Science & ML',
    concepts: [
      { slug: 'data-cleaning', title: 'Data cleaning', question: { en: 'Can we trust these order slips?', tr: 'Bu sipariş fişlerine güvenebilir miyiz?' }, episode: dataCleaning },
      { slug: 'mean-median', title: 'Mean & median', question: { en: 'How big is a normal order?', tr: 'Normal bir sipariş ne kadar?' }, episode: meanMedian },
      { slug: 'correlation-causation', title: 'Correlation & causation', question: { en: 'Does ice cream sell pizza?', tr: 'Dondurma pizza mı sattırıyor?' }, episode: correlationCausation },
      { slug: 'ab-testing', title: 'A/B testing', question: { en: 'Which menu sells more?', tr: 'Hangi menü daha çok sattırır?' }, episode: abTesting },
      { slug: 'regression', title: 'Regression', question: { en: 'How many pizzas tomorrow?', tr: 'Yarın kaç pizza satarız?' }, episode: regression },
      { slug: 'features-labels', title: 'Features & labels', question: { en: 'How does a trainee learn what is ready?', tr: 'Çırak pizzanın piştiğini nasıl öğrenir?' }, episode: featuresLabels },
      { slug: 'train-test-split', title: 'Train & test split', question: { en: 'Is it fair to ask the same questions?', tr: 'Aynı soruları sormak adil mi?' }, episode: trainTestSplit },
      { slug: 'overfitting', title: 'Overfitting', question: { en: 'Can you learn too exactly?', tr: 'Fazla ezberlemek olur mu?' }, episode: overfitting },
      { slug: 'decision-tree', title: 'Decision tree', question: { en: 'Can questions decide?', tr: 'Sorular karar verebilir mi?' }, episode: decisionTree },
      { slug: 'clustering', title: 'Clustering', question: { en: 'What kinds of guests do we have?', tr: 'Kaç çeşit müşterimiz var?' }, episode: clustering },
      { slug: 'precision-recall', title: 'Precision & recall', question: { en: 'When is an alarm a good alarm?', tr: 'İyi bir alarm nasıl olur?' }, episode: precisionRecall },
      { slug: 'gradient-descent', title: 'Gradient descent', question: { en: 'How do you find the best oven setting?', tr: 'En iyi fırın ayarı nasıl bulunur?' }, episode: gradientDescent },
      { slug: 'neural-network', title: 'Neural network', question: { en: 'How do simple cooks solve something hard?', tr: 'Basit aşçılar zor bir işi nasıl çözer?' }, episode: neuralNetwork },
      { slug: 'data-drift', title: 'Data drift', question: { en: 'Why did the good guess get worse?', tr: 'İyi tahmin neden kötüleşti?' }, episode: dataDrift },
    ],
  },
  {
    slug: 'ai-engineering',
    title: 'AI Engineering',
    concepts: [
      { slug: 'llm', title: 'LLM', question: { en: 'How does it know the next word?', tr: 'Sıradaki kelimeyi nereden biliyor?' }, episode: llm },
      { slug: 'token', title: 'Token', question: { en: 'Does it read letters or words?', tr: 'Harf mi okur, kelime mi?' }, episode: token },
      { slug: 'context-window', title: 'Context window', question: { en: 'How much fits on the counter?', tr: 'Tezgâha ne kadar kâğıt sığar?' }, episode: contextWindow },
      { slug: 'prompt-engineering', title: 'Prompt engineering', question: { en: 'Why did it make the wrong pizza?', tr: 'Neden yanlış pizza yaptı?' }, episode: promptEngineering },
      { slug: 'hallucination', title: 'Hallucination', question: { en: 'Why is it so sure and so wrong?', tr: 'Neden bu kadar emin ama yanlış?' }, episode: hallucination },
      { slug: 'embedding', title: 'Embedding', question: { en: 'Which pizza tastes like this one?', tr: 'Hangi pizza buna benziyor?' }, episode: embedding },
      { slug: 'rag', title: 'RAG', question: { en: 'What if it looks it up first?', tr: 'Önce kitaba baksa ne olur?' }, episode: rag },
      { slug: 'structured-output', title: 'Structured output', question: { en: 'Can the oven read a poem?', tr: 'Fırın şiir okuyabilir mi?' }, episode: structuredOutput },
      { slug: 'tool-use', title: 'Tool use', question: { en: 'Can it only talk?', tr: 'Yalnızca konuşabiliyor mu?' }, episode: toolUse },
      { slug: 'agent', title: 'Agent', question: { en: 'Can it plan the party alone?', tr: 'Partiyi tek başına planlayabilir mi?' }, episode: agent },
      { slug: 'mcp', title: 'MCP', question: { en: 'Why does every tool need its own plug?', tr: 'Neden her aletin fişi farklı?' }, episode: mcp },
      { slug: 'evals', title: 'Evals', question: { en: 'Is the new recipe really better?', tr: 'Yeni tarif gerçekten daha mı iyi?' }, episode: evals },
      { slug: 'prompt-injection', title: 'Prompt injection', question: { en: 'What if the note gives the orders?', tr: 'Ya sipariş notu emir verirse?' }, episode: promptInjection },
      { slug: 'fine-tuning', title: 'Fine-tuning', question: { en: 'Can we teach it our style?', tr: 'Ona kendi tarzımızı öğretebilir miyiz?' }, episode: fineTuning },
    ],
  },
]

export interface Entry {
  category: Category
  concept: Concept
  episode: Episode
  path: string
}

/** Everything that can be watched today, in order. */
export const playlist: Entry[] = catalog.flatMap((category) =>
  category.concepts.flatMap((concept) =>
    concept.episode ? [{ category, concept, episode: concept.episode, path: `${category.slug}/${concept.slug}` }] : [],
  ),
)
