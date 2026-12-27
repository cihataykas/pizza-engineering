import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// Put a bar with your own name into the Performance tab
performance.mark('menu-start')
drawMenu(pizzas)
performance.measure('draw the menu', 'menu-start')

// And ask real visitors: when did they see the main thing?
new PerformanceObserver((list) => {
  const last = list.getEntries().at(-1)
  console.log('LCP', Math.round(last.startTime), 'ms')
}).observe({ type: 'largest-contentful-paint', buffered: true })`

export const script = buildScript([
  chapter('Guessing', 'Tahmin etmek', [
    cue('open', 6,
      'The guests complain: one pizza takes 20 minutes. What should we do?',
      'Müşteriler şikâyetçi: bir pizza 20 dakika sürüyor. Ne yapmalı?'),
    cue('guess', 8.5,
      'Buy a faster oven, says the owner. It costs a fortune, and saves 2 minutes. Hardly anybody would notice.',
      'Dükkân sahibi hızlı bir fırın alalım diyor. Bir servet tutar ve 2 dakika kazandırır. Kimse pek fark etmez.'),
  ]),
  chapter('Measuring', 'Ölçmek', [
    cue('measure', 6.5,
      'So we follow one pizza with a stopwatch, and draw a bar for every step.',
      'O zaman bir pizzayı kronometreyle izleyelim ve her adım için bir çubuk çizelim.'),
    cue('longest', 9,
      'Look: the oven needs only 4 minutes. The longest bar is the way to the cheese, down in the cellar: 12 minutes.',
      'Bak: fırın yalnızca 4 dakika. En uzun çubuk peynirin yolu, ta bodruma kadar: 12 dakika.'),
    cue('fix', 7.5,
      'So the cheese moves next to the counter. 12 minutes become 1, and the pizza is ready after 9.',
      'Peyniri tezgâhın yanına alıyoruz. 12 dakika 1’e iniyor, pizza 9 dakikada hazır.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is called profiling. In your browser, the Performance tab draws such bars for every page.',
      'Buna profiling denir. Tarayıcındaki Performance sekmesi her sayfa için böyle çubuklar çizer.'),
    cue('vitals', 10.5,
      'Three numbers say how a page feels. LCP: when do I see the main thing? INP: how fast does it answer? CLS: does it jump around?',
      'Üç sayı, sayfanın nasıl hissettirdiğini söyler. LCP: asıl şeyi ne zaman görürüm? INP: ne kadar hızlı tepki verir? CLS: yerinden oynuyor mu?'),
    cue('usual', 9.5,
      'Often, the longest bar is one of these: too much JavaScript, huge pictures, or a list that is drawn again and again.',
      'En uzun çubuk çoğu zaman şunlardan biridir: fazla JavaScript, kocaman resimler ya da tekrar tekrar çizilen bir liste.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('phone', 9,
      'Your own computer is a fast kitchen. Your guests may have an old phone and a slow line, so measure there, too.',
      'Senin bilgisayarın hızlı bir mutfak. Müşterinin telefonu eski, hattı yavaş olabilir. Bir de orada ölç.'),
    cue('budget', 8.5,
      'A big app gets slow in small steps. So set a limit, and let a robot check it at every change.',
      'Büyük bir uygulama azar azar yavaşlar. O yüzden bir sınır koy, her değişiklikte de bir robot kontrol etsin.'),
    cue('recap', 6,
      'In one line: measure first, shorten the longest bar, and measure again.',
      'Tek cümleyle: önce ölç, en uzun çubuğu kısalt, sonra yine ölç.'),
  ]),
])
