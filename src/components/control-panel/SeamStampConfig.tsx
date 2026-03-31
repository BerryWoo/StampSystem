import { Switch, Select, InputNumber, Divider } from 'antd';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';

export function SeamStampConfig() {
  const { config, updateConfig } = useStore();
  const { t } = useTranslation();
  const seamStamp = config.seamStamp;

  const updateSeamStamp = (partial: Partial<typeof seamStamp>) => {
    updateConfig({ seamStamp: { ...seamStamp, ...partial } });
  };

  return (
    <>
      <Divider orientation="left" plain>
        {t('mode.seamTitle')}
      </Divider>

      <div className="section">
        <div className="switch-row">
          <label>{t('mode.enableSeam')}</label>
          <Switch
            checked={seamStamp.enabled}
            onChange={(checked) => updateSeamStamp({ enabled: checked })}
          />
        </div>

        {seamStamp.enabled && (
          <>
            <div className="form-item">
              <label>{t('mode.stampMode')}</label>
              <Select
                style={{ width: '100%' }}
                value={seamStamp.mode}
                onChange={(value) => updateSeamStamp({ mode: value })}
              >
                <Select.Option value="all">{t('mode.allPages')}</Select.Option>
                <Select.Option value="single">{t('mode.single')}</Select.Option>
                <Select.Option value="double">{t('mode.double')}</Select.Option>
                <Select.Option value="random">{t('mode.random')}</Select.Option>
              </Select>
            </div>

            <div className="form-item">
              <label>{t('mode.maxSplit')}</label>
              <InputNumber
                style={{ width: '100%' }}
                min={2}
                max={50}
                value={seamStamp.maxSplit}
                onChange={(value) => updateSeamStamp({ maxSplit: value || 20 })}
              />
            </div>

            <div className="form-item">
              <label>{t('mode.position')}</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <Select
                  style={{ flex: 1 }}
                  value={seamStamp.position}
                  onChange={(value) => updateSeamStamp({ position: value })}
                >
                  <Select.Option value="left">{t('mode.left')}</Select.Option>
                  <Select.Option value="right">{t('mode.right')}</Select.Option>
                </Select>
                <InputNumber
                  style={{ flex: 1 }}
                  min={0}
                  max={100}
                  value={seamStamp.verticalPercent}
                  onChange={(value) => updateSeamStamp({ verticalPercent: value || 50 })}
                  formatter={(value) => `${value}%`}
                  parser={(value) => Number(value?.replace('%', ''))}
                />
              </div>
            </div>

            <div className="switch-row">
              <label>{t('mode.rotateEdge')}</label>
              <Switch
                checked={seamStamp.rotateEdge}
                onChange={(checked) => updateSeamStamp({ rotateEdge: checked })}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}
