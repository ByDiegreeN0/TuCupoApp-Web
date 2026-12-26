/** Token of the open session. Set by `auth` and read by the repositories. */
let current: string | null = null;

export const credentials = {
  token: () => current,
  set: (token: string | null) => {
    current = token;
  },
};
