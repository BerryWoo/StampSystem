import { Upload, Select } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import { useStore } from '../../store/useStore';
import { usePdfUpload } from '../../hooks/usePdfUpload';
import { useTranslation } from 'react-i18next';

const { Dragger } = Upload;

export function FileUpload() {
  const { pdfFiles, currentPdfIndex, setCurrentPdfIndex, setCurrentPage } = useStore();
  const { handlePdfUpload } = usePdfUpload();
  const { t } = useTranslation();

  return (
    <div className="section">
      <label>{t('upload.title')}</label>
      <Dragger
        multiple
        accept=".pdf"
        showUploadList={false}
        beforeUpload={(file) => {
          handlePdfUpload([file]);
          return false;
        }}
      >
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p className="ant-upload-text">{t('upload.hint')}</p>
      </Dragger>

      {pdfFiles.length > 0 && (
        <Select
          style={{ width: '100%', marginTop: 8 }}
          value={currentPdfIndex}
          onChange={(value) => {
            setCurrentPdfIndex(value);
            setCurrentPage(1);
          }}
        >
          {pdfFiles.map((pdf, index) => (
            <Select.Option key={pdf.id} value={index}>
              {pdf.name} ({pdf.pageCount}P)
            </Select.Option>
          ))}
        </Select>
      )}
    </div>
  );
}
