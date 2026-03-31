import type { StampImage } from '../types';
import { env } from '../config/env';

interface StampConfig {
  name: string;
  file: string;
}

export async function loadStampsFromConfig(): Promise<StampImage[]> {
  try {
    const response = await fetch(`${env.stampsDir}/config.json`);
    const config: StampConfig[] = await response.json();

    const stamps = await Promise.all(
      config.map(async (item) => {
        const path = `${env.stampsDir}/${item.file}`;
        try {
          const response = await fetch(path);
          const blob = await response.blob();
          const file = new File([blob], item.file, { type: blob.type || 'image/png' });
          return {
            id: `stamp-${item.name}`,
            name: item.name,
            file,
            url: path,
            type: 'builtin' as const,
          } as StampImage;
        } catch {
          console.warn(`Failed to load stamp: ${item.name}`);
          return null;
        }
      }),
    );

    return stamps.filter((s): s is StampImage => s !== null);
  } catch (error) {
    console.error('Failed to load stamp config:', error);
    return [];
  }
}
