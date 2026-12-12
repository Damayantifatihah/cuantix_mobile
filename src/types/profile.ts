
export type UserProfile = {
  id?: string | number;
  name?: string;
  full_name?: string;
  username?: string;
  email?: string;
  phone?: string;
  birth_date?: string;
  role?: string;
};

export type ProfileForm = {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
};
