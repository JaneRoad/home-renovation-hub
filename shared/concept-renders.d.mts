export interface ConceptRenderItem {
  id: string;
  file: string | null;
  url: string | null;
  pending: boolean;
  pendingLabel: string | null;
  tag: string;
  title: string;
  caption: string;
}

export const CONCEPT_RENDERS_FOOTNOTE: string;
export const CONCEPT_RENDERS: readonly ConceptRenderItem[];
