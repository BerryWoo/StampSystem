import { describe, it, expect } from 'vitest';
import type { AppConfig } from '../types';

describe('TypeScript types', () => {
  it('default config should satisfy AppConfig', () => {
    const config: AppConfig = {
      overlay: true,
      stampConfig: { size: 40, rotation: 0, opacity: 100 },
      seamStamp: {
        enabled: false,
        mode: 'all',
        maxSplit: 20,
        position: 'right',
        verticalPercent: 50,
        rotateEdge: false,
      },
      normalStamp: { enabled: true, mode: 'last' },
    };
    expect(config.overlay).toBe(true);
  });
});
