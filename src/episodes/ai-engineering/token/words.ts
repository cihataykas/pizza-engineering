import { labels } from '../../../engine/language'

/** The words drawn in the scene. `pieces` is the order, cut up. A space belongs to the piece after it. */
export const words = labels({
  en: {
    pieces: ['Extra', ' mo', 'zz', 'arella', ',', ' please'], you: 'You', robot: 'Robot', letters: 'letters and words', text: 'Text', numbers: 'Numbers',
    common: 'Common', rare: 'Rare', kinds: ['a word', 'part of a word', 'a comma'], sent: 'You send', got: 'You get', time: 'Time', many: 'How\nmany z?', hmm: 'Hmm…', sees: 'Robot sees', see: 'You see',
    model: 'Model', reads: 'reads', writes: 'writes', counts: 'counts', piece: 'piece', number: 'number',
  },
  tr: {
    pieces: ['Bol', ' mo', 'zz', 'arella', ',', ' lütfen'], you: 'Sen', robot: 'Robot', letters: 'harfler ve kelimeler', text: 'Metin', numbers: 'Sayılar',
    common: 'Sık geçen', rare: 'Seyrek', kinds: ['bir kelime', 'kelime parçası', 'bir virgül'], sent: 'Giden', got: 'Gelen', time: 'Süre', many: 'Kaç tane\nz var?', hmm: 'Şey…', sees: 'Robot görür', see: 'Sen görürsün',
    model: 'Model', reads: 'okur', writes: 'yazar', counts: 'sayar', piece: 'parça', number: 'numara',
  },
})
