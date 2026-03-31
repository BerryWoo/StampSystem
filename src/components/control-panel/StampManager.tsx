import { useState, type FC } from 'react';
import { Upload, Modal, Empty, Typography, message } from 'antd';
import { CloseCircleFilled } from '@ant-design/icons';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';
import type { StampImage } from '../../types';

const { Text } = Typography;

export const StampManager: FC = () => {
  const { t } = useTranslation();
  const { stampImages, currentStampIndex, setCurrentStampIndex, addStampImage, removeStampImage } =
    useStore();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const selectedStamp = stampImages[currentStampIndex] ?? null;

  const handleSelect = (index: number) => {
    setCurrentStampIndex(index);
  };

  const handleDelete = (stamp: StampImage) => {
    Modal.confirm({
      content: t('stampManager.deleteConfirm', { name: stamp.name }),
      onOk: () => {
        removeStampImage(stamp.id);
        message.success(t('stampManager.deleteSuccess'));
      },
    });
  };

  const handleUpload = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      message.error(t('stampManager.fileTooLarge'));
      return false;
    }
    const url = URL.createObjectURL(file);
    const stamp: StampImage = {
      id: `custom-${Date.now()}`,
      name: file.name.replace(/\.[^.]+$/, ''),
      file,
      url,
      type: 'custom',
    };
    addStampImage(stamp);
    setCurrentStampIndex(useStore.getState().stampImages.length - 1);
    message.success(t('stampManager.uploadSuccess'));
    return false;
  };

  if (stampImages.length === 0) {
    return (
      <div style={{ padding: '12px 0' }}>
        <Empty description={t('stampManager.emptyList')} image={Empty.PRESENTED_IMAGE_SIMPLE} />
        <Upload.Dragger
          accept=".png,.jpg,.jpeg"
          showUploadList={false}
          beforeUpload={handleUpload}
          style={{ marginTop: 12 }}
        >
          <Text type="secondary">{t('stampManager.uploadHint')}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {t('stampManager.uploadFormat')}
          </Text>
        </Upload.Dragger>
      </div>
    );
  }

  return (
    <div style={{ padding: '12px 0' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 8,
        }}
      >
        {stampImages.map((stamp, index) => (
          <div
            key={stamp.id}
            onClick={() => handleSelect(index)}
            onMouseEnter={() => setHoveredId(stamp.id)}
            onMouseLeave={() => setHoveredId(null)}
            style={{
              position: 'relative',
              width: 80,
              height: 80,
              border: index === currentStampIndex ? '2px solid #1677ff' : '1px solid #d9d9d9',
              borderRadius: 6,
              cursor: 'pointer',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#fafafa',
            }}
          >
            <img
              src={stamp.url}
              alt={stamp.name}
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
            />
            {hoveredId === stamp.id && stamp.type === 'custom' && (
              <CloseCircleFilled
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(stamp);
                }}
                style={{
                  position: 'absolute',
                  top: 2,
                  right: 2,
                  color: '#ff4d4f',
                  fontSize: 16,
                  cursor: 'pointer',
                }}
              />
            )}
          </div>
        ))}
      </div>

      {selectedStamp && (
        <div
          style={{
            marginTop: 12,
            textAlign: 'center',
            padding: 8,
            border: '1px solid #d9d9d9',
            borderRadius: 6,
            background: '#fafafa',
          }}
        >
          <img
            src={selectedStamp.url}
            alt={selectedStamp.name}
            style={{ maxWidth: 160, maxHeight: 160, objectFit: 'contain' }}
          />
          <div style={{ marginTop: 4 }}>
            <Text type="secondary">{selectedStamp.name}</Text>
          </div>
        </div>
      )}

      <Upload.Dragger
        accept=".png,.jpg,.jpeg"
        showUploadList={false}
        beforeUpload={handleUpload}
        style={{ marginTop: 12 }}
      >
        <Text type="secondary">{t('stampManager.uploadHint')}</Text>
        <br />
        <Text type="secondary" style={{ fontSize: 12 }}>
          {t('stampManager.uploadFormat')}
        </Text>
      </Upload.Dragger>
    </div>
  );
};
