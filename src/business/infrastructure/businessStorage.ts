const KEY = 'last.business';

/** The last business seen in this browser, as text. */
export const businessStorage = {
  read: async () => localStorage.getItem(KEY),
  save: async (business: string) => localStorage.setItem(KEY, business),
};
