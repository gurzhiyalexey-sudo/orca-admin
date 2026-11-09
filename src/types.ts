export interface Ingredient {
  name: string;
  quantity: string;
}

export interface Step {
  title: string;
  body: string;
  scale_oil: boolean;
}

export interface AdminRecipe {
  id: number;
  slug: string;
  title: string;
  intro: string;
  category: string;
  cut_group: 'cubes' | 'slices' | 'sticks' | 'grater';
  cut: string;
  short_cut: string;
  time: string;
  image_url: string;
  ingredients: Ingredient[];
  steps: Step[];
  footnote: string | null;
  tip_title: string | null;
  tip: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface FormErrors {
  [key: string]: string[] | string | undefined;
}

