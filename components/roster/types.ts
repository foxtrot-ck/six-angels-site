// Who an entry of the roster is, as the page that renders it knows them (the roster itself only carries profile ids).
export interface RosterPerson {
  name: string;
  /** the profile page */
  href?: string;
}

export type RosterPeople = Record<string, RosterPerson>;
