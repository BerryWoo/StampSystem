import { Switch, Select, Alert, Button, List, Popconfirm, Divider } from 'antd';
import { DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';

export function NormalStampConfig() {
  const {
    config,
    updateConfig,
    customStamps,
    setCustomStamps,
    setCurrentPage,
    setFlashingStampId,
  } = useStore();
  const { t } = useTranslation();
  const normalStamp = config.normalStamp;

  const updateNormalStamp = (partial: Partial<typeof normalStamp>) => {
    updateConfig({ normalStamp: { ...normalStamp, ...partial } });
  };

  return (
    <>
      <Divider orientation="left" plain>
        {t('mode.normalTitle')}
      </Divider>

      <div className="section">
        <div className="switch-row">
          <label>{t('mode.enableNormal')}</label>
          <Switch
            checked={normalStamp.enabled}
            onChange={(checked) => updateNormalStamp({ enabled: checked })}
          />
        </div>

        {normalStamp.enabled && (
          <>
            <div className="form-item">
              <label>{t('mode.stampMode')}</label>
              <Select
                style={{ width: '100%' }}
                value={normalStamp.mode}
                onChange={(value) => updateNormalStamp({ mode: value })}
              >
                <Select.Option value="none">{t('mode.none')}</Select.Option>
                <Select.Option value="first">{t('mode.first')}</Select.Option>
                <Select.Option value="last">{t('mode.last')}</Select.Option>
                <Select.Option value="all">{t('mode.all')}</Select.Option>
                <Select.Option value="custom">{t('mode.custom')}</Select.Option>
              </Select>
            </div>

            {normalStamp.mode === 'custom' && (
              <>
                <Alert
                  message={t('action.addPosition')}
                  type="info"
                  style={{ marginTop: 8, marginBottom: 12 }}
                  showIcon
                />

                {customStamps.length > 0 && (
                  <div className="custom-stamps-list">
                    <label>
                      {t('customStamp.title')} (
                      {t('customStamp.count', { count: customStamps.length })})
                    </label>
                    <List
                      size="small"
                      dataSource={customStamps}
                      renderItem={(stamp, index) => (
                        <List.Item
                          actions={[
                            <Button
                              key="view"
                              type="text"
                              size="small"
                              icon={<EyeOutlined />}
                              onClick={() => {
                                setCurrentPage(stamp.pageNumber);
                                setFlashingStampId(stamp.id);
                              }}
                              title={t('customStamp.jumpToPage')}
                            />,
                            <Popconfirm
                              key="delete"
                              title={t('customStamp.confirmDelete')}
                              onConfirm={() => {
                                setCustomStamps(customStamps.filter((_, i) => i !== index));
                              }}
                            >
                              <Button type="text" danger size="small" icon={<DeleteOutlined />} />
                            </Popconfirm>,
                          ]}
                        >
                          <List.Item.Meta
                            title={t('customStamp.page', { page: stamp.pageNumber })}
                            description={t('customStamp.position', {
                              x: stamp.x.toFixed(1),
                              y: stamp.y.toFixed(1),
                            })}
                          />
                        </List.Item>
                      )}
                    />
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
