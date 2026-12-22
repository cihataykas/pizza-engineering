/** With different plugs, every robot needs an adapter for every tool. */
export const adapters = (robots: number, tools: number) => robots * tools
/** With one agreed socket, everyone needs one part. */
export const agreed = (robots: number, tools: number) => robots + tools

export const ROBOTS = 3
export const TOOLS = 4
