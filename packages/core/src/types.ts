export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export type BlockType =
  | 'section'
  | 'container'
  | 'columns'
  | 'navbar'
  | 'heading'
  | 'text'
  | 'button'
  | 'image'
  | 'video'
  | 'badge'
  | 'icon-box'
  | 'testimonial'
  | 'stats'
  | 'accordion'
  | 'gallery'
  | 'logo-cloud'
  | 'divider'
  | 'spacer'
  | 'countdown'
  | 'form';

export interface StyleProperties {
  // Layout
  display?: string;
  flexDirection?: 'row' | 'column';
  justifyContent?: string;
  alignItems?: string;
  gap?: string;
  gridTemplateColumns?: string;
  // Sizing
  width?: string;
  maxWidth?: string;
  minHeight?: string;
  height?: string;
  // Spacing
  paddingTop?: string;
  paddingRight?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  // Typography
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textAlign?: 'left' | 'center' | 'right';
  color?: string;
  // Background & Visual
  backgroundColor?: string;
  backgroundGradient?: string;
  backgroundImage?: string;
  borderRadius?: string;
  borderWidth?: string;
  borderColor?: string;
  borderStyle?: string;
  boxShadow?: string;
  opacity?: string;
  objectFit?: 'cover' | 'contain' | 'fill';
}

export interface ResponsiveStyles {
  base: StyleProperties;
  tablet?: Partial<StyleProperties>;
  mobile?: Partial<StyleProperties>;
}

export interface DeviceVisibility {
  desktop: boolean;
  tablet: boolean;
  mobile: boolean;
}

export interface BlockNode {
  id: string;
  type: BlockType;
  name: string;
  props: Record<string, any>;
  styles: ResponsiveStyles;
  children?: BlockNode[];
  hidden?: Partial<DeviceVisibility>;
  locked?: boolean;
}

export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  borderRadius: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  theme: ThemeConfig;
}

export interface PageMeta {
  title: string;
  description: string;
  ogImage?: string;
  favicon?: string;
}

export interface PageDocument {
  id: string;
  name: string;
  slug: string;
  status: 'draft' | 'published';
  views?: number;
  meta: PageMeta;
  theme: ThemeConfig;
  root: BlockNode[];
  createdAt: string;
  updatedAt: string;
}

export interface SaaSLead {
  id: string;
  pageId: string;
  pageName: string;
  data: Record<string, string>;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  plan: string;
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  createdAt: string;
}

export interface SavedBlock {
  id: string;
  name: string;
  category: string;
  node: BlockNode;
  createdAt: string;
}

export type TemplateId =
  | 'blank'
  | 'saas-launch'
  | 'ecommerce-sale'
  | 'course-webinar'
  | 'real-estate'
  | 'agency-portfolio';
