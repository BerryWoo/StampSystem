import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { Button, Empty, Spin, Space, Typography, message, Tooltip } from 'antd';
import { LeftOutlined, RightOutlined, UndoOutlined, RedoOutlined } from '@ant-design/icons';
import * as pdfjsLib from 'pdfjs-dist';
import { useStore } from '../store/useStore';
import { useTranslation } from 'react-i18next';
import { MM_TO_POINTS } from '../config/pdf';
import { loadImage } from '../utils/imageCache';
import type { Coordinate, CustomStamp } from '../types';
import './PDFPreview.css';

const { Text } = Typography;

function debounce<T extends (...args: any[]) => void>(fn: T, delay: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: any[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  }) as T;
}

export default function PDFPreview() {
  const {
    pdfFiles,
    currentPdfIndex,
    currentPage,
    setCurrentPage,
    stampImages,
    currentStampIndex,
    config,
    customStamps,
    setCustomStamps,
    flashingStampId,
    setFlashingStampId,
    undoCustomStamps,
    redoCustomStamps,
    canUndoCustomStamps,
    canRedoCustomStamps,
  } = useStore();

  const { t } = useTranslation();

  const pdfFile = pdfFiles[currentPdfIndex] || null;
  const stampImage = stampImages[currentStampIndex] || null;

  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [scale, setScale] = useState(1);
  const [mouseCoord, setMouseCoord] = useState<Coordinate | null>(null);
  const [flashCount, setFlashCount] = useState(0);

  useEffect(() => {
    if (flashingStampId && flashCount < 4) {
      const timer = setTimeout(() => {
        setFlashingStampId(null);
        setTimeout(() => {
          if (flashCount < 3) {
            setFlashingStampId(flashingStampId);
            setFlashCount(flashCount + 1);
          } else {
            setFlashCount(0);
          }
        }, 150);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [flashingStampId, flashCount]);

  useEffect(() => {
    if (!pdfFile) {
      setPdfDoc(null);
      return;
    }

    const loadPdf = async () => {
      setLoading(true);
      try {
        const arrayBuffer = await pdfFile.file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({
          data: arrayBuffer,
          password: pdfFile.password,
        }).promise;
        setPdfDoc(pdf);
      } catch (error) {
        console.error('Failed to load PDF:', error);
      } finally {
        setLoading(false);
      }
    };

    loadPdf();
  }, [pdfFile]);

  const renderPdfPage = useCallback(async () => {
    if (!pdfDoc || !pdfCanvasRef.current) return;

    try {
      const page = await pdfDoc.getPage(currentPage);
      const viewport = page.getViewport({ scale: 1 });

      const containerWidth = containerRef.current?.clientWidth || 800;
      const containerHeight = containerRef.current?.clientHeight || 600;

      const scaleX = (containerWidth - 40) / viewport.width;
      const scaleY = (containerHeight - 80) / viewport.height;
      const fitScale = Math.min(scaleX, scaleY, 1.5);

      setScale(fitScale);

      const scaledViewport = page.getViewport({ scale: fitScale });
      const canvas = pdfCanvasRef.current;
      const overlay = overlayCanvasRef.current;
      if (!canvas) return;

      const context = canvas.getContext('2d');
      if (!context) return;

      canvas.width = scaledViewport.width;
      canvas.height = scaledViewport.height;

      if (overlay) {
        overlay.width = scaledViewport.width;
        overlay.height = scaledViewport.height;
      }

      await page.render({
        canvasContext: context,
        viewport: scaledViewport,
      }).promise;
    } catch (error) {
      console.error('Failed to render PDF page:', error);
    }
  }, [pdfDoc, currentPage]);

  const renderStampOverlay = useCallback(async () => {
    if (!overlayCanvasRef.current || !pdfDoc) return;

    const overlay = overlayCanvasRef.current;
    const context = overlay.getContext('2d');
    if (!context) return;

    context.clearRect(0, 0, overlay.width, overlay.height);

    if (!stampImage) return;

    try {
      const img = await loadImage(stampImage.url);

      if (config.normalStamp.enabled && config.normalStamp.mode === 'custom') {
        drawStampPreview(context, img);
      }

      if (config.seamStamp.enabled) {
        drawSeamStampPreview(context, img);
      }
    } catch (error) {
      console.error('Failed to render stamp overlay:', error);
    }
  }, [stampImage, config, customStamps, flashingStampId, scale, pdfDoc, currentPage]);

  const debouncedRenderOverlay = useMemo(
    () => debounce(renderStampOverlay, 100),
    [renderStampOverlay],
  );

  useEffect(() => {
    setLoading(true);
    renderPdfPage().finally(() => setLoading(false));
  }, [renderPdfPage]);

  useEffect(() => {
    debouncedRenderOverlay();
  }, [debouncedRenderOverlay]);

  const drawStampPreview = (context: CanvasRenderingContext2D, img: HTMLImageElement) => {
    if (customStamps.length === 0) return;

    const stampSize = config.stampConfig.size * MM_TO_POINTS;
    const aspectRatio = img.width / img.height;
    const stampWidth = stampSize * scale;
    const stampHeight = stampWidth / aspectRatio;

    customStamps.forEach((stamp) => {
      if (stamp.pageNumber === currentPage) {
        const x = stamp.x * scale - stampWidth / 2;
        const y = stamp.y * scale - stampHeight / 2;

        context.save();
        context.globalAlpha = config.stampConfig.opacity / 100;
        context.translate(x + stampWidth / 2, y + stampHeight / 2);
        context.rotate((config.stampConfig.rotation * Math.PI) / 180);
        context.drawImage(img, -stampWidth / 2, -stampHeight / 2, stampWidth, stampHeight);
        context.restore();

        if (flashingStampId === stamp.id) {
          context.save();
          context.strokeStyle = '#ff4d4f';
          context.lineWidth = 4;
          context.globalAlpha = 1;
          context.strokeRect(x, y, stampWidth, stampHeight);
          context.restore();
        }
      }
    });
  };

  const drawSeamStampPreview = (context: CanvasRenderingContext2D, img: HTMLImageElement) => {
    if (!pdfDoc) return;

    const totalPages = Math.min(pdfDoc.numPages, config.seamStamp.maxSplit);
    const currentSlice = currentPage - 1;

    if (currentSlice >= totalPages) return;

    const viewport = pdfCanvasRef.current
      ? { width: pdfCanvasRef.current.width, height: pdfCanvasRef.current.height }
      : { width: 800, height: 600 };

    const stampHeightMm = config.stampConfig.size;
    const stampHeightPoints = stampHeightMm * MM_TO_POINTS * scale;
    const aspectRatio = img.width / img.height;
    const stampFullWidth = stampHeightPoints * aspectRatio;

    const sliceWidth = stampFullWidth / totalPages;
    const sliceX = currentSlice * (img.width / totalPages);

    const x = config.seamStamp.position === 'right' ? viewport.width - sliceWidth : 0;
    const y = (viewport.height * config.seamStamp.verticalPercent) / 100 - stampHeightPoints / 2;

    context.save();
    context.globalAlpha = config.stampConfig.opacity / 100;

    context.drawImage(
      img,
      sliceX,
      0,
      img.width / totalPages,
      img.height,
      x,
      y,
      sliceWidth,
      stampHeightPoints,
    );
    context.restore();

    context.strokeStyle = '#ff4d4f';
    context.lineWidth = 2;
    context.setLineDash([5, 5]);
    context.strokeRect(x, y, sliceWidth, stampHeightPoints);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (config.normalStamp.mode !== 'custom' || !overlayCanvasRef.current) return;

    const canvas = overlayCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;

    const newCustomStamp: CustomStamp = {
      id: `${Date.now()}-${Math.random()}`,
      pageNumber: currentPage,
      x,
      y,
    };

    setCustomStamps([...customStamps, newCustomStamp]);
    message.success(t('preview.addedStamp', { count: customStamps.length + 1, page: currentPage }));
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!overlayCanvasRef.current) return;

    const canvas = overlayCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;

    setMouseCoord({ x, y });
  };

  const handleMouseLeave = () => {
    setMouseCoord(null);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (pdfDoc && currentPage < pdfDoc.numPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  if (!pdfFile) {
    return (
      <div className="preview-empty">
        <Empty description={t('preview.uploadHint')} />
      </div>
    );
  }

  return (
    <div className="pdf-preview">
      <div className="preview-toolbar">
        <Space>
          <Tooltip title={t('preview.undo')}>
            <Button
              icon={<UndoOutlined />}
              onClick={undoCustomStamps}
              disabled={!canUndoCustomStamps()}
            />
          </Tooltip>
          <Tooltip title={t('preview.redo')}>
            <Button
              icon={<RedoOutlined />}
              onClick={redoCustomStamps}
              disabled={!canRedoCustomStamps()}
            />
          </Tooltip>
        </Space>
        <Space>
          <Button icon={<LeftOutlined />} onClick={handlePrevPage} disabled={currentPage <= 1}>
            {t('preview.prevPage')}
          </Button>
          <Text>
            {currentPage} / {pdfDoc?.numPages || 0}
          </Text>
          <Button
            icon={<RightOutlined />}
            onClick={handleNextPage}
            disabled={!pdfDoc || currentPage >= pdfDoc.numPages}
          >
            {t('preview.nextPage')}
          </Button>
        </Space>

        {mouseCoord && (
          <Text type="secondary" style={{ marginLeft: 16 }}>
            X: {mouseCoord.x.toFixed(2)} mm, Y: {mouseCoord.y.toFixed(2)} mm
          </Text>
        )}

        {config.normalStamp.mode === 'custom' && (
          <Text type="warning" style={{ marginLeft: 16 }}>
            {t('preview.clickToAdd')}
          </Text>
        )}
      </div>

      <div ref={containerRef} className="preview-container">
        <Spin spinning={loading} tip={t('preview.loading')}>
          <div className="preview-canvas-container">
            <canvas ref={pdfCanvasRef} />
            <canvas
              ref={overlayCanvasRef}
              onClick={handleCanvasClick}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{
                cursor: config.normalStamp.mode === 'custom' ? 'crosshair' : 'default',
              }}
            />
          </div>
        </Spin>
      </div>
    </div>
  );
}
