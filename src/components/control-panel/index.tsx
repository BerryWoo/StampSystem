import { Collapse, Button, Alert, Select } from 'antd';
import { FileUpload } from './FileUpload';
import { StampManager } from './StampManager';
import { SeamStampConfig } from './SeamStampConfig';
import { NormalStampConfig } from './NormalStampConfig';
import { StampPropertyConfig } from './StampPropertyConfig';
import { useStore } from '../../store/useStore';
import { usePdfProcess } from '../../hooks/usePdfProcess';
import { useStamps } from '../../hooks/useStamps';
import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import './styles.css';

export default function ControlPanel() {
  useStamps();
  const { handleProcess, processing } = usePdfProcess();
  const { t } = useTranslation();

  const collapseItems = useMemo(
    () => [
      {
        key: '1',
        label: t('upload.title'),
        children: (
          <>
            <FileUpload />
            <StampManager />
          </>
        ),
      },
      {
        key: '2',
        label: t('mode.title'),
        children: (
          <>
            <div className="section">
              <label>{t('mode.overlayLabel')}</label>
              <OverlaySelect />
            </div>
            <SeamStampConfig />
            <NormalStampConfig />
          </>
        ),
      },
      {
        key: '3',
        label: t('stampProp.title'),
        children: <StampPropertyConfig />,
      },
    ],
    [t],
  );

  return (
    <div className="control-panel">
      <Collapse defaultActiveKey={['1', '2', '3']} bordered={false} items={collapseItems} />

      <div className="process-section">
        <Button type="primary" size="large" block loading={processing} onClick={handleProcess}>
          {t('action.process')}
        </Button>
      </div>

      <div className="tips-section">
        <Alert
          message={t('tips.title')}
          description={
            <ul>
              <li>{t('tips.tip1')}</li>
              <li>{t('tips.tip2')}</li>
              <li>{t('tips.tip3')}</li>
            </ul>
          }
          type="info"
          showIcon
        />
      </div>
    </div>
  );
}

function OverlaySelect() {
  const { config, updateConfig } = useStore();
  const { t } = useTranslation();

  return (
    <Select
      style={{ width: '100%' }}
      value={config.overlay ? 'on-top' : 'behind'}
      onChange={(value) => updateConfig({ overlay: value === 'on-top' })}
      options={[
        { value: 'on-top', label: t('mode.onTop') },
        { value: 'behind', label: t('mode.behind') },
      ]}
    />
  );
}
