import { message } from 'antd';
import { useStore } from '../store/useStore';
import { processPDFs } from '../utils/pdfProcessor';
import { useTranslation } from 'react-i18next';

export function usePdfProcess() {
  const {
    pdfFiles,
    stampImages,
    currentStampIndex,
    config,
    customStamps,
    setProcessing,
    processing,
  } = useStore();
  const { t } = useTranslation();

  const handleProcess = async () => {
    if (pdfFiles.length === 0) {
      message.warning(t('action.uploadFirst'));
      return;
    }

    if (config.normalStamp.enabled && !stampImages[currentStampIndex]) {
      message.warning(t('action.selectStamp'));
      return;
    }

    if (config.normalStamp.mode === 'custom' && customStamps.length === 0) {
      message.warning(t('action.addPosition'));
      return;
    }

    setProcessing(true);
    try {
      await processPDFs(
        pdfFiles,
        stampImages[currentStampIndex],
        config,
        customStamps,
        t('fileOutput.stamped'),
        t('fileOutput.zipName'),
      );
      message.success(t('action.success'));
    } catch (error) {
      message.error(t('action.failed', { message: (error as Error).message }));
    } finally {
      setProcessing(false);
    }
  };

  return { handleProcess, processing };
}
