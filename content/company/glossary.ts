// The product's own words, one set per language (content/company/<lang>/glossary.ts), so every page of a language
// says them the same way. tests/company-copy.test.ts checks that each term appears in that language's pages.
export interface Glossary {
  gateway: string;
  directory: string;
  clubSites: string;
  profileRecord: string;
  workerApp: string;
  straightTalk: string;
  nonProfit: string;
  sexWork: string;
  /** the people who pay: always a neutral word */
  clients: string;
}

export const GLOSSARY: Glossary = {
  gateway: 'gateway',
  directory: 'directory',
  clubSites: 'club sites',
  profileRecord: 'profile record',
  workerApp: 'worker app',
  straightTalk: 'straight talk',
  nonProfit: 'non-profit',
  sexWork: 'sex work',
  clients: 'clients',
};
