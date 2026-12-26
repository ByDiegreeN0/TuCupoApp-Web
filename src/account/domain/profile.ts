export interface Profile {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo: string | null;
  /** "YYYY-MM-DD" day. */
  birthDate: string | null;
}

/** The email identifies the account and is not editable from the app. */
export type ProfileData = Omit<Profile, 'id' | 'email'>;
