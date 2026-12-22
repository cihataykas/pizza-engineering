import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `void ServeGuest()
{
    var plate = new Plate();
    plate.Use();
} // Nobody can reach this plate any more. The collector may take it.

void SaveBill(string text)
{
    using var file = new StreamWriter("bill.txt");
    file.WriteLine(text);
} // The file is closed right here, not some time later.`

export const script = buildScript([
  chapter('Plates everywhere', 'Her yer tabak', [
    cue('open', 6,
      'Guests eat, stand up and go. Their empty plates stay on the table.',
      'Müşteriler yiyor, kalkıyor ve gidiyor. Boş tabakları masada kalıyor.'),
    cue('full', 6.5,
      'More guests come, more plates come. Soon there is no room for a new pizza.',
      'Yeni müşteri, yeni tabak. Az sonra yeni bir pizzaya yer kalmıyor.'),
    cue('wrong', 7,
      'So a cook clears up, in a hurry, and takes a plate while the guest is still eating!',
      'Bir aşçı aceleyle masayı topluyor ve müşteri daha yerken tabağını alıyor!'),
  ]),
  chapter('One question per plate', 'Her tabağa tek soru', [
    cue('ask', 7.5,
      'So we get a collector, who asks one question about every plate: does anyone still hold it?',
      'Biz de bir toplayıcı alıyoruz. Her tabak için tek soru soruyor: bunu hâlâ tutan var mı?'),
    cue('take', 5,
      'If someone holds it, it stays. If nobody does, it goes.',
      'Tutan varsa tabak kalıyor. Kimse tutmuyorsa gidiyor.'),
    cue('young', 7,
      'Most plates are done quickly. So new plates are checked often, and old ones rarely.',
      'Çoğu tabağın işi çabuk biter. O yüzden yeni tabaklara sık, eskilere seyrek bakılıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'In .NET this is garbage collection. An object that the program can no longer reach is removed.',
      '.NET’te buna garbage collection denir. Programın artık ulaşamadığı nesneler bellekten silinir.'),
    cue('gen', 8,
      'New objects are generation 0. Those that stay move on to 1 and then 2, which is checked least.',
      'Yeni nesneler generation 0’dadır. Kalanlar 1’e, sonra 2’ye geçer. 2’ye en seyrek bakılır.'),
    cue('pause', 7.5,
      'While it works, the program may have to stop. Usually this pause is too short to notice.',
      'Toplama sırasında programın durması gerekebilir. Bu ara çoğu zaman fark edilmeyecek kadar kısadır.'),
    cue('using', 7.5,
      'Do not leave files and connections to it. The word “using” closes them right after use.',
      'Dosya ve bağlantıları ona bırakma. “using” sözcüğü onları iş bitince hemen kapatır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('hold', 7.5,
      'We see when a plate is empty. .NET does not: what you still hold stays, needed or not.',
      'Tabağın boş olduğunu biz görürüz. .NET göremez: hâlâ tuttuğun şey, gereksiz de olsa kalır.'),
    cue('recap', 6.5,
      'Garbage collection in one line: what nobody can reach is cleared away for you.',
      'Tek cümleyle garbage collection: kimsenin ulaşamadığı şey senin yerine toplanır.'),
  ]),
])
