export interface ConceptRenderItem {
  id: string;
  cameraId: string;
  cameraCode: string;
  file: string;
  url: string;
  featured: boolean;
  tag: string;
  title: string;
  caption: string;
}

export const CONCEPT_RENDERS_FOOTNOTE: string;
export const CONCEPT_RENDERS: readonly ConceptRenderItem[];
