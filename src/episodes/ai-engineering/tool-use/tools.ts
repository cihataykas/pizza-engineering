/** The tools that the shop offers to the robot. Risky ones need a person's yes. */
export const tools = {
  stock: { risky: false },
  clock: { risky: false },
  courier: { risky: true },
} as const
export type ToolName = keyof typeof tools

export interface Slip { tool: string; input: string }
export type Outcome = { kind: 'result'; value: string } | { kind: 'ask a person' } | { kind: 'refused' }

export const storeroom: Record<string, number> = { mushrooms: 3, olives: 5 }

/** The shop's program reads a slip and decides. The robot only wrote it. */
export function handle(slip: Slip, personSaidYes = false): Outcome {
  if (!Object.hasOwn(tools, slip.tool)) return { kind: 'refused' }
  const name = slip.tool as ToolName
  if (tools[name].risky && !personSaidYes) return { kind: 'ask a person' }
  if (name === 'clock') return { kind: 'result', value: '19:30' }
  if (name === 'courier') return { kind: 'result', value: 'OK' }
  const count = storeroom[slip.input]
  return count === undefined ? { kind: 'refused' } : { kind: 'result', value: String(count) }
}
