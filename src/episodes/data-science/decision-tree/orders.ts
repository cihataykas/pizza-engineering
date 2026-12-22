export type PizzaName = 'Margherita' | 'Diavola' | 'Prosciutto'
export type Question = 'meat' | 'hot' | 'hat'
/** An old order: what we know about the guest, and what they liked. */
export type Guest = Record<Question, boolean> & { look: number; pizza: PizzaName }

const guest = (look: number, meat: boolean, hot: boolean, hat: boolean, pizza: PizzaName): Guest => ({ look, meat, hot, hat, pizza })
export const orders: Guest[] = [
  guest(0, false, false, true, 'Margherita'),
  guest(1, true, true, false, 'Diavola'),
  guest(2, false, true, false, 'Margherita'),
  guest(3, true, false, true, 'Prosciutto'),
  guest(4, true, true, true, 'Diavola'),
  guest(5, false, false, false, 'Margherita'),
  guest(6, false, true, true, 'Margherita'),
  guest(0, true, false, false, 'Prosciutto'),
  guest(2, true, true, true, 'Diavola'),
  guest(1, false, false, false, 'Margherita'),
  guest(5, true, false, false, 'Prosciutto'),
  guest(3, false, false, true, 'Margherita'),
]

/** The pizza that most guests in a group liked. It is the best guess for the whole group. */
export function favorite(group: readonly Guest[]): PizzaName {
  const count = (pizza: PizzaName) => group.filter((g) => g.pizza === pizza).length
  return group.map((g) => g.pizza).reduce((best, next) => (count(next) > count(best) ? next : best))
}
/** How many guests would get the wrong pizza if everyone in the group got the favorite. */
export const wrong = (group: readonly Guest[]) => (group.length ? group.filter((g) => g.pizza !== favorite(group)).length : 0)

export const sides = (group: readonly Guest[], question: Question) =>
  [group.filter((g) => g[question]), group.filter((g) => !g[question])] as const
export const wrongAfter = (group: readonly Guest[], question: Question) => sides(group, question).reduce((sum, side) => sum + wrong(side), 0)

/** The question that leaves the fewest wrong pizzas. */
export const bestQuestion = (group: readonly Guest[], questions: readonly Question[] = ['hat', 'hot', 'meat']) =>
  questions.reduce((best, next) => (wrongAfter(group, next) < wrongAfter(group, best) ? next : best))

export type Tree = { pizza: PizzaName } | { question: Question; yes: Tree; no: Tree }
/** Asks the best question, then does the same again in each group, until a group agrees. */
export function grow(group: readonly Guest[]): Tree {
  if (wrong(group) === 0) return { pizza: favorite(group) }
  const question = bestQuestion(group)
  const [yes, no] = sides(group, question)
  return { question, yes: grow(yes), no: grow(no) }
}
