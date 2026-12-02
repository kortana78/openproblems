export type PublicUserInput = {
  id: string;
  email: string;
  name: string;
  role: string;
  bio: string | null;
  affiliation: string | null;
  website: string | null;
  orcid: string | null;
  isPublic: boolean;
  createdAt: Date;
};

export function publicUser(user: PublicUserInput) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    bio: user.bio,
    affiliation: user.affiliation,
    website: user.website,
    orcid: user.orcid,
    isPublic: user.isPublic,
    createdAt: user.createdAt.toISOString(),
  };
}
