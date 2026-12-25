import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `$ curl -o page.html -s -w "$STEPS" https://pizza.example/menu

# Seconds since the start:
DNS found the address    0.021
TCP is connected         0.048
TLS is locked            0.079
First byte arrived       0.141
Page is complete         0.156`

export const script = buildScript([
  chapter('One moment on the screen', 'Ekranda bir an', [
    cue('open', 6.5,
      'You type pizza.example and press Enter. A moment later, the page is there.',
      'pizza.example yazıp Enter’a basıyorsun. Bir an sonra sayfa karşında.'),
    cue('race', 6.5,
      'It looks like magic. But in that short moment, a whole delivery took place.',
      'Sihir gibi. Ama o kısacık anda koca bir teslimat yapıldı.'),
  ]),
  chapter('The same moment, slowly', 'Aynı an, ağır çekimde', [
    cue('find', 7,
      'First your browser needs the address of the shop. It asks DNS, the address book.',
      'Önce tarayıcına dükkânın adresi lazım. Adres defterine, yani DNS’e soruyor.'),
    cue('knock', 6.5,
      'Then it knocks on the door. Are you there? Yes, I am. This part is called TCP.',
      'Sonra kapıyı çalıyor. Orada mısın? Evet, buradayım. Bu adımın adı TCP.'),
    cue('lock', 7,
      'Both agree on a secret lock, so that nobody on the way can read along. That is TLS.',
      'İkisi gizli bir kilitte anlaşıyor. Yolda kimse okuyamasın diye. Bunun adı TLS.'),
    cue('ask', 5.5,
      'Now the order slip goes out: the menu page, please. That is HTTP.',
      'Şimdi sipariş fişi gidiyor: menü sayfası, lütfen. Bu da HTTP.'),
    cue('boxes', 6,
      'The kitchen is the server. It sends the page back in many small boxes.',
      'Mutfak, yani server, sayfayı birçok küçük kutuyla geri yolluyor.'),
    cue('build', 7,
      'The browser opens them and builds the page: first the text, then colors and pictures.',
      'Tarayıcı kutuları açıp sayfayı kuruyor: önce yazı, sonra renkler ve resimler.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'What you typed is a URL. It says how to go, to which shop, and for which page.',
      'Yazdığın şeyin adı URL. Nasıl gidileceğini, hangi dükkâna ve hangi sayfaya gidileceğini söyler.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('fast', 6.5,
      'A real delivery takes half an hour. All of this often takes less than a second.',
      'Gerçek teslimat yarım saat sürer. Bunların hepsi çoğu zaman bir saniyeden kısa.'),
    cue('second', 7,
      'And the second visit is even shorter. The address and the pictures are already here.',
      'İkinci ziyaret daha da kısa. Adres ve resimler zaten sende.'),
    cue('recap', 6,
      'From URL to page in one line: find it, knock, lock, ask, and build.',
      'Tek cümleyle URL’den sayfaya: bul, kapıyı çal, kilitle, iste ve kur.'),
  ]),
])
