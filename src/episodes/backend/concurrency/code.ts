export const sequentialCode = `for (const order of orders) {
  await bake(order)
}`

export const concurrentCode = `await Promise.all(
  orders.map(bake)
)`
