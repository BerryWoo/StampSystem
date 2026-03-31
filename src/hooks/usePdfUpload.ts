import { message } from 'antd';
import * as pdfjsLib from 'pdfjs-dist';
import { useStore } from '../store/useStore';
import type { PDFFile } from '../types';
import { useTranslation } from 'react-i18next';

export function usePdfUpload() {
  const { pdfFiles, addPdfFiles, setCurrentPdfIndex, setCurrentPage } = useStore();
  const { t } = useTranslation();

  const handlePdfUpload = async (files: File[]) => {
    const newPdfFiles: PDFFile[] = [];

    for (const file of files) {
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        message.error(t('upload.notPdf', { name: file.name }));
        continue;
      }

      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        newPdfFiles.push({
          id: `${Date.now()}-${Math.random()}`,
          name: file.name,
          file,
          pageCount: pdf.numPages,
        });
      } catch (error: any) {
        if (error.name === 'PasswordException') {
          const password = prompt(t('upload.passwordPrompt', { name: file.name }));
          if (password) {
            try {
              const arrayBuffer = await file.arrayBuffer();
              const pdf = await pdfjsLib.getDocument({ data: arrayBuffer, password }).promise;
              newPdfFiles.push({
                id: `${Date.now()}-${Math.random()}`,
                name: file.name,
                file,
                pageCount: pdf.numPages,
                password,
              });
            } catch {
              message.error(t('upload.wrongPassword', { name: file.name }));
            }
          }
        } else {
          message.error(t('upload.loadFailed', { name: file.name }));
        }
      }
    }

    addPdfFiles(newPdfFiles);
    if (pdfFiles.length === 0 && newPdfFiles.length > 0) {
      setCurrentPdfIndex(0);
      setCurrentPage(1);
    }
  };

  return { handlePdfUpload };
}
