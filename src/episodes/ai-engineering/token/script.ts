import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { getEncoding } from 'js-tiktoken'

// One of many lists of pieces. Another model may use another list.
const list = getEncoding('o200k_base')

const tokens = list.encode('Extra mozzarella, please')

tokens              // only numbers, this is what the model gets
tokens.length       // what you pay for and wait for
list.decode(tokens) // 'Extra mozzarella, please'`

export const script = buildScript([
  chapter('Can you read this?', 'Bunu okuyabilir misin?', [
    cue('open', 7.5,
      'Ada writes: extra mozzarella, please. You read letters and words. What does the robot read?',
      'Ada yazıyor: Bol mozzarella, lütfen. Sen harf ve kelime okursun. Peki robot ne okur?'),
    cue('numbers', 7,
      'Inside, the robot only works with numbers. So we have to change the text first.',
      'Robotun içi yalnızca sayılarla çalışır. O yüzden önce metni çevirmemiz gerekiyor.'),
  ]),
  chapter('Cut it like a pizza', 'Pizza gibi dilimle', [
    cue('cut', 6.5,
      'We cut the text into pieces, like a pizza into slices.',
      'Metni parçalara ayırıyoruz. Tıpkı pizzayı dilimler gibi.'),
    cue('rare', 7.5,
      'A common word stays in one piece. A rare one, like mozzarella, gets three.',
      'Sık geçen kelime tek parça kalır. Mozzarella gibi seyrek olanı üçe bölünür.'),
    cue('list', 7,
      'Every piece has a number on a long list. The robot gets only the numbers.',
      'Her parçanın uzun bir listede numarası var. Robota yalnızca numaralar gider.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'Each piece is called a token. It can be a word, a part of a word, or just a comma.',
      'Her parçanın adı token. Bir kelime, kelimenin bir parçası ya da tek bir virgül olabilir.'),
    cue('pay', 8,
      'You often pay for each token, the ones you send and the ones you get. And more tokens take longer.',
      'Çoğu zaman giden ve gelen her token için ödersin. Token arttıkça bekleme de uzar.'),
    cue('language', 8,
      'Other languages may need more pieces. This sentence takes 5 in English and 8 in Turkish.',
      'Başka diller daha çok parça isteyebilir. Bu cümle İngilizcede 5, Türkçede 8 parça.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('letters', 9,
      'How many times is the letter z in mozzarella? Hard for the robot. It sees three numbers, not ten letters.',
      'Mozzarella’da kaç tane z var? Robot için zor. O on harfi değil, üç numarayı görür.'),
    cue('differ', 9,
      'Pizza slices are all the same size. Tokens are not. And every model cuts in its own way, so this is an example.',
      'Pizza dilimleri birbirine eşittir, token’lar değil. Üstelik her model farklı keser. Bu yalnızca bir örnek.'),
    cue('recap', 7,
      'Token in one line: the small piece of text that a model reads, writes and counts.',
      'Tek cümleyle token: modelin okuduğu, yazdığı ve saydığı küçük metin parçası.'),
  ]),
])
