/** every pitch data file under `root`, relative to it */
export function pitchData(root: string): string[];
/** why this build must stop, or null */
export function realmProblem(env: Record<string, string | undefined>, root: string): string | null;
