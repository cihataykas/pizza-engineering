import { labels } from '../../../engine/language'

/** The words drawn in the scene. */
export const words = labels({
  en: {
    shop: 'Shop {n}', steps: '{n} steps', walls: 'From the walls: 1 step', gap: 'In between: 1 step', same: 'Equally wide', both: '1 step from both walls', wide: '2 steps wide',
    rule: 'Rule', places: 'Every place and size', few: 'Too few', guess: 'iOS guesses', fight: 'Two that fight', ignore: 'one is ignored', warn: 'Warning!',
    row: 'side by side', column: 'one below the other', top: 'on top of each other', kept: 'Rules kept', nice: 'Looks good?', where: '6 steps from the left', how: '1 step from the next one',
  },
  tr: {
    shop: 'Dükkân {n}', steps: '{n} adım', walls: 'Duvarlardan: 1 adım', gap: 'Araları: 1 adım', same: 'Aynı genişlikte', both: 'iki duvardan 1 adım', wide: '2 adım geniş',
    rule: 'Kural', places: 'Her şeyin yeri ve boyu', few: 'Kural az', guess: 'iOS tahmin eder', fight: 'İkisi çelişiyor', ignore: 'biri yok sayılır', warn: 'Uyarı!',
    row: 'yan yana', column: 'alt alta', top: 'üst üste', kept: 'Kurallara uygun', nice: 'Güzel mi?', where: 'soldan 6 adım', how: 'yanındakinden 1 adım',
  },
})
