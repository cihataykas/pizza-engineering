import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-r4nd0m';
  img-src 'self' https://photos.example;
  connect-src 'self' https://api.pizza.example;
  report-to doorkeeper

<!-- runs, because it wears the number of today's visit -->
<script nonce="r4nd0m" src="/menu.js"></script>

<!-- does not run -->
<script src="https://stranger.example/sauce.js"></script>`

export const script = buildScript([
  chapter('Anyone can walk in', 'Giren girene', [
    cue('open', 7.5,
      'We have helpers from outside: one brings pictures, one plays music, one counts the guests.',
      'Dışarıdan yardımcılarımız var: biri resim getiriyor, biri müzik çalıyor, biri müşterileri sayıyor.'),
    cue('stranger', 9,
      'One day, a stranger in an apron walks into the kitchen. Nobody asks. Everyone thinks somebody else knows them.',
      'Bir gün önlüklü bir yabancı mutfağa giriyor. Kimse sormuyor. Herkes onu bir başkası tanıyor sanıyor.'),
  ]),
  chapter('A list at the door', 'Kapıda bir liste', [
    cue('list', 8.5,
      'So we hang a list at the door: who may cook here, where pictures may come from, where letters may go.',
      'O zaman kapıya bir liste asalım: burada kim pişirebilir, resimler nereden gelebilir, mektuplar nereye gidebilir.'),
    cue('stop', 8,
      'The stranger is not on the list. The doorkeeper does not let them in, and writes it down for us.',
      'Yabancı listede yok. Kapıdaki görevli onu içeri almıyor ve bize not ediyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 9.5,
      'This list is a Content Security Policy, CSP. Our server sends it along with the page, and the browser is the doorkeeper.',
      'Bu listenin adı Content Security Policy, kısaca CSP. Server onu sayfayla birlikte yollar, kapıdaki görevli de tarayıcıdır.'),
    cue('nonce', 8.5,
      'Our own scripts wear a nonce: a number that is new on every visit. Without the right number, nobody cooks.',
      'Kendi script’lerimiz bir nonce takar: her ziyarette yeni bir numara. Doğru numarası olmayan pişiremez.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('second', 7,
      'CSP is the second lock, not the first. Text from guests must still stay behind glass.',
      'CSP ikinci kilittir, birinci değil. Müşteriden gelen yazı yine cam arkasında kalmalı.'),
    cue('habits', 9.5,
      'Three more habits: update your packages, put no secret key into the page, and check everything again on the server.',
      'Üç alışkanlık daha: paketlerini güncelle, sayfaya gizli anahtar koyma ve her şeyi server’da bir daha kontrol et.'),
    cue('browser', 7.5,
      'Because the page is in the hands of the guest. They can open it, read it and change it.',
      'Çünkü sayfa müşterinin elindedir. Açabilir, okuyabilir ve değiştirebilir.'),
    cue('recap', 6,
      'CSP in one line: only those on the list may work in our page.',
      'Tek cümleyle CSP: sayfamızda yalnızca listedekiler çalışabilir.'),
  ]),
])
