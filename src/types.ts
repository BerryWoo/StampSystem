export interface PDFFile {
  id: string;
  name: string;
  file: File;
  pageCount: number;
  password?: string;
}

export interface StampImage {
  id: string;
  name: string;
  file: File;
  url: string;
  type: 'builtin' | 'custom';
}

export interface StampConfig {
  size: number; // mm
  rotation: number; // degree
  opacity: number; // 0-100
}

export interface SeamStampConfig {
  enabled: boolean;
  mode: 'all' | 'single' | 'double' | 'random';
  maxSplit: number;
  position: 'left' | 'right';
  verticalPercent: number;
  rotateEdge: boolean;
}

export interface NormalStampConfig {
  enabled: boolean;
  mode: 'none' | 'first' | 'last' | 'all' | 'custom';
  customPages?: number[];
  x?: number;
  y?: number;
}

export interface CustomStamp {
  id: string;
  pageNumber: number;
  x: number;
  y: number;
}

export interface AppConfig {
  overlay: boolean;
  stampConfig: StampConfig;
  seamStamp: SeamStampConfig;
  normalStamp: NormalStampConfig;
}

export interface Coordinate {
  x: number;
  y: number;
}
