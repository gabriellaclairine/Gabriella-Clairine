type Content = { projects: { hidden: boolean }[]; pages: { hidden: boolean }[] }
export const PAGES: string[]
export const ART: string[]
export function visible<T extends Content>(content: T): T
export function check(content: Content): string[]
