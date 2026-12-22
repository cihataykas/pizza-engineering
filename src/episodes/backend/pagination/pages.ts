/** Order numbers, newest first, and the two usual ways to cut them into pages. */
export const offsetPage = (rows: number[], offset: number, limit: number) => rows.slice(offset, offset + limit)

export const cursorPage = (rows: number[], after: number, limit: number) => rows.filter((id) => id < after).slice(0, limit)
