import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const routes = [
  { path: '/', page: Home },
  { path: '/menu', page: Menu },
  { path: '/pizza/:name', page: PizzaPage },
  { path: '*', page: NotFound },
]

<Link to="/pizza/funghi">Funghi</Link>`

export const script = buildScript([
  chapter('One address for everything', 'Her şeye tek adres', [
    cue('open', 6,
      'The window can show many pages: the menu, and one page for each pizza.',
      'Vitrinde birçok sayfa var: menü ve her pizza için ayrı bir sayfa.'),
    cue('tell', 7,
      'A guest finds the Funghi page and tells a friend: look at this one!',
      'Müşteri Funghi sayfasını buluyor ve arkadaşına söylüyor: buna bak!'),
    cue('lost', 7,
      'But there is only one address, pizza.shop. The friend lands on the first page.',
      'Ama tek bir adres var: pizza.shop. Arkadaşı hep ilk sayfaya geliyor.'),
  ]),
  chapter('Every page gets an address', 'Her sayfanın bir adresi olsun', [
    cue('signs', 7,
      'So every page gets its own address. A list says which address shows what.',
      'O zaman her sayfaya bir adres verelim. Bir liste de hangisi neyi gösterir, söylesin.'),
    cue('go', 8,
      'The guest picks the menu, then Funghi. The address changes, and only the window changes with it.',
      'Müşteri menüyü, sonra Funghi’yi seçiyor. Adres değişiyor, yalnızca vitrinin içi yenileniyor.'),
    cue('back', 7,
      'The back button works too: one step back shows the menu again.',
      'Geri düğmesi de çalışıyor: bir adım geri gidince yine menü geliyor.'),
    cue('share', 7,
      'And the friend can open the same address, and see the Funghi at once.',
      'Arkadaşı da aynı adresi açınca Funghi’yi hemen görüyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'Choosing what to show from the address is called routing. Each line is a route.',
      'Adrese bakıp ne göstereceğini seçmeye routing denir. Her satır bir route’tur.'),
    cue('param', 8,
      'One route can cover many pages. The last part can be funghi, napoli or orto.',
      'Tek bir route birçok sayfaya yeter. Son kısım funghi, napoli ya da orto olabilir.'),
    cue('missing', 7,
      'And if no route fits, say so clearly: 404, this page does not exist.',
      'Hiçbir route uymuyorsa açıkça söyle: 404, böyle bir sayfa yok.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('server', 9,
      'A shop is always there. A web page is not: open the address directly, and the server must know it too.',
      'Dükkân hep yerinde durur. Web sayfası öyle değil: adresi doğrudan açarsan, onu server da bilmeli.'),
    cue('recap', 6,
      'Routing in one line: the address decides what you see.',
      'Tek cümleyle routing: ne göreceğine adres karar verir.'),
  ]),
])
