import type { Metadata } from 'next';

export type SocialImage = {
  url: string;
  width: number;
  height: number;
  alt: string;
  type: 'image/png';
};

export const socialImage: SocialImage = {
  url: '/og.png',
  width: 1200,
  height: 630,
  alt: 'OpenProblems: The questions we haven\'t answered. 118 problems across 10 disciplines.',
  type: 'image/png',
};

export const leanSocialImage: SocialImage = {
  url: '/og-lean.png',
  width: 1200,
  height: 630,
  alt: 'OpenProblems Proof Lab: Don\'t trust the proof. Check it. Try Lean 4 in the official playground.',
  type: 'image/png',
};

export const abcSocialImage: SocialImage = {
  url: '/og-abc.png',
  width: 1200,
  height: 630,
  alt: 'OpenProblems: The abc conjecture. Open problem, disputed proof, Lean skeleton.',
  type: 'image/png',
};

type SocialMetadataInput = {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  image?: SocialImage;
};

export function socialMetadata({
  title,
  description,
  path,
  type = 'website',
  image = socialImage,
}: SocialMetadataInput): Pick<Metadata, 'openGraph' | 'twitter'> {
  const fullTitle = `${title} · OpenProblems`;

  return {
    openGraph: {
      title: fullTitle,
      description,
      type,
      url: path,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
  };
}
