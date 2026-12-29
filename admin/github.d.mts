export function pushToGithub(root: string, out: (s: string) => void): Promise<boolean>
export interface Version { id: string; when: number; current: boolean; link: string }
export function githubVersions(root: string): Promise<Version[]>
export function githubContent(root: string, id: string): Promise<string>
export function restoreGithub(root: string, id: string, out: (s: string) => void): Promise<boolean>
export function githubIsCurrent(root: string): Promise<boolean>
