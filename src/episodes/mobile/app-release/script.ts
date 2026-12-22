import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `app.post('/orders', (request) => {
  const version = Number(request.header('app-version'))

  // Old apps do not know about sizes yet
  const size = version < 2 ? 'medium' : request.body.size

  return kitchen.make(request.body.pizza, size)
})`

export const script = buildScript([
  chapter('A new menu for every truck', 'Her kamyona yeni menü', [
    cue('open', 6,
      'We have five trucks on the road. Today we want to give them menu 2.',
      'Yolda beş kamyonumuz var. Bugün onlara menü 2’yi vermek istiyoruz.'),
    cue('review', 7,
      'First an inspector must check the menu. That can take hours, sometimes days.',
      'Önce bir denetçi menüye bakmalı. Bu saatler, bazen günler sürebilir.'),
    cue('broken', 8,
      'The kitchen could not wait and switched to menu 2. Now the trucks with menu 1 get no answer.',
      'Mutfak beklemeyip menü 2’ye geçti. Şimdi menü 1’li kamyonlar cevap alamıyor.'),
  ]),
  chapter('Old and new together', 'Eski ve yeni bir arada', [
    cue('both', 7,
      'So the kitchen learns to serve both menus, the old one and the new one.',
      'Bu yüzden mutfak iki menüye de bakmayı öğreniyor: eskisine de yenisine de.'),
    cue('first', 7,
      'The inspector says yes. One truck gets the new menu first, and we watch it.',
      'Denetçi onaylıyor. Yeni menüyü önce tek bir kamyon alıyor, biz de izliyoruz.'),
    cue('rest', 7,
      'All is well, so the others follow. But the last truck comes back a week later.',
      'Her şey yolunda, diğerleri de alıyor. Ama son kamyon bir hafta sonra dönüyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is an app release. The inspector is the store review of the App Store or Google Play.',
      'Bu bir app release. Denetçi de App Store’un ya da Google Play’in incelemesi.'),
    cue('staged', 8,
      'Starting with a few people is called a staged rollout. You can pause it if something breaks.',
      'Az kişiyle başlamaya staged rollout denir. Bir şey bozulursa durdurabilirsin.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('stay', 6,
      'A truck comes home one day. Some people never update their app.',
      'Kamyon bir gün eve döner. Bazı insanlar ise uygulamasını hiç güncellemez.'),
    cue('back', 7,
      'And you cannot pull a version back from a phone. You can only send a newer one.',
      'Üstelik telefondaki sürümü geri alamazsın. Yalnızca daha yenisini gönderebilirsin.'),
    cue('recap', 7,
      'App release in one line: go out step by step, and keep the old version working.',
      'Tek cümleyle app release: adım adım yayınla, eski sürümü de çalışır tut.'),
  ]),
])
