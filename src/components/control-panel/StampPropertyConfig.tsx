import { InputNumber } from 'antd';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';

export function StampPropertyConfig() {
  const { config, updateConfig } = useStore();
  const { t } = useTranslation();
  const stampConfig = config.stampConfig;

  const updateStampConfig = (partial: Partial<typeof stampConfig>) => {
    updateConfig({ stampConfig: { ...stampConfig, ...partial } });
  };

  return (
    <div className="section">
      <div className="form-item">
        <label>{t('stampProp.size')}</label>
        <InputNumber
          style={{ width: '100%' }}
          min={10}
          max={100}
          value={stampConfig.size}
          onChange={(value) => updateStampConfig({ size: value || 40 })}
        />
      </div>

      <div className="form-item">
        <label>{t('stampProp.rotation')}</label>
        <InputNumber
          style={{ width: '100%' }}
          min={-180}
          max={180}
          value={stampConfig.rotation}
          onChange={(value) => updateStampConfig({ rotation: value || 0 })}
        />
      </div>

      <div className="form-item">
        <label>{t('stampProp.opacity')}</label>
        <InputNumber
          style={{ width: '100%' }}
          min={0}
          max={100}
          value={stampConfig.opacity}
          onChange={(value) => updateStampConfig({ opacity: value || 100 })}
        />
      </div>
    </div>
  );
}
