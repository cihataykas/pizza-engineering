import { labels } from '../../../engine/language'

/** The words drawn in the scene. */
export const words = labels({
  en: {
    book: 'Notebook', lines: ['Pizzas', 'Tables', 'Money'], people: ['Cook', 'Waiter', 'Owner'], view: 'View {n}',
    looks: 'comes to look', works: 'keeps working', updated: 'updated', same: 'not touched', drawing: 'While it is drawn', later: 'Later', counts: 'counts', not: 'does not count', reads: 'reads',
  },
  tr: {
    book: 'Defter', lines: ['Pizzalar', 'Masalar', 'Para'], people: ['Aşçı', 'Garson', 'Sahip'], view: 'View {n}',
    looks: 'bakmaya geldi', works: 'işine devam', updated: 'güncellendi', same: 'dokunulmadı', drawing: 'View çizilirken', later: 'Sonra', counts: 'sayılır', not: 'sayılmaz', reads: 'okur',
  },
})
