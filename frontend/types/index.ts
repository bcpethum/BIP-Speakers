export type HeroImage = {
  id: string;
  url: string;
  altText: string;
  sortOrder: number;
  isActive: boolean;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  specifications: Record<string, string>;
  stock: number;
  image: string;
  additionalImages: string[];
  isActive: boolean;
};
