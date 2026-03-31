import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { loadStampsFromConfig } from '../services/stampService';

export function useStamps() {
  const { setStampImages, setCurrentStampIndex } = useStore();

  useEffect(() => {
    loadStampsFromConfig().then((stamps) => {
      if (stamps.length > 0) {
        setStampImages(stamps);
        setCurrentStampIndex(0);
      }
    });
  }, [setStampImages, setCurrentStampIndex]);
}
