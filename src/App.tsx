import { Layout, Typography, Button, Drawer, ConfigProvider, theme, Spin } from 'antd';
import { MenuOutlined, SunOutlined, MoonOutlined, LogoutOutlined } from '@ant-design/icons';
import { lazy, Suspense, useState, useEffect } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import LoginPage from './components/LoginPage';
import { isAuthEnabled } from './services/authService';
import { env } from './config/env';
import { useTranslation } from 'react-i18next';
import { useStore } from './store/useStore';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { usePdfProcess } from './hooks/usePdfProcess';
import './App.css';

const ControlPanel = lazy(() => import('./components/control-panel'));
const PDFPreview = lazy(() => import('./components/PDFPreview'));

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const toggleLang = () => {
    const newLang = i18n.language === 'zh' ? 'en' : 'zh';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };
  return (
    <Button
      size="small"
      onClick={toggleLang}
      style={{
        color: 'white',
        background: 'rgba(255,255,255,0.15)',
        border: '1px solid rgba(255,255,255,0.4)',
      }}
    >
      {t('language.switch')}
    </Button>
  );
}

function App() {
  const { t } = useTranslation();
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const {
    currentPage,
    setCurrentPage,
    customStamps,
    undoCustomStamps,
    redoCustomStamps,
    canUndoCustomStamps,
    canRedoCustomStamps,
    isAuthenticated,
    logout,
  } = useStore();
  const { handleProcess, processing } = usePdfProcess();

  if (isAuthEnabled() && !isAuthenticated) {
    return (
      <ErrorBoundary>
        <ConfigProvider
          theme={{ algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm }}
        >
          <LoginPage />
        </ConfigProvider>
      </ErrorBoundary>
    );
  }

  useKeyboardShortcuts({
    onPrevPage: () => {
      if (currentPage > 1) setCurrentPage(currentPage - 1);
    },
    onNextPage: () => {
      setCurrentPage(currentPage + 1);
    },
    onUndo: () => {
      if (canUndoCustomStamps()) undoCustomStamps();
    },
    onRedo: () => {
      if (canRedoCustomStamps()) redoCustomStamps();
    },
    onProcess: () => {
      if (!processing) handleProcess();
    },
    onDeleteLastStamp: () => {
      if (customStamps.length > 0) {
        const store = useStore.getState();
        store.removeCustomStamp(store.customStamps.length - 1);
      }
    },
  });

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  return (
    <ErrorBoundary>
      <ConfigProvider theme={{ algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm }}>
        <Layout className="app-layout">
          <Header className="app-header">
            <Title level={3} style={{ color: 'white', margin: 0 }}>
              {env.appTitle}
            </Title>
            <div className="header-right">
              {isMobile && (
                <Button
                  type="text"
                  icon={<MenuOutlined />}
                  style={{ color: 'white' }}
                  onClick={() => setDrawerVisible(true)}
                />
              )}
              <Button
                size="small"
                onClick={() => setIsDark(!isDark)}
                style={{
                  color: 'white',
                  background: 'rgba(255,255,255,0.15)',
                  border: '1px solid rgba(255,255,255,0.4)',
                }}
                icon={isDark ? <SunOutlined /> : <MoonOutlined />}
              >
                {isDark ? t('theme.light') : t('theme.dark')}
              </Button>
              <LanguageSwitcher />
              {isAuthEnabled() && (
                <Button
                  size="small"
                  icon={<LogoutOutlined />}
                  onClick={logout}
                  style={{
                    color: 'white',
                    background: 'rgba(255,255,255,0.15)',
                    border: '1px solid rgba(255,255,255,0.4)',
                  }}
                >
                  {t('app.logout')}
                </Button>
              )}
            </div>
          </Header>
          <Layout>
            {isMobile ? (
              <Drawer
                title={null}
                placement="left"
                width="85%"
                onClose={() => setDrawerVisible(false)}
                open={drawerVisible}
                styles={{ body: { padding: 0 } }}
              >
                <Suspense fallback={<Spin />}>
                  <ControlPanel />
                </Suspense>
              </Drawer>
            ) : (
              <Sider width={420} className="control-sider" theme="light">
                <Suspense fallback={<Spin />}>
                  <ControlPanel />
                </Suspense>
              </Sider>
            )}
            <Content className="preview-content">
              <Suspense fallback={<Spin />}>
                <PDFPreview />
              </Suspense>
            </Content>
          </Layout>
        </Layout>
      </ConfigProvider>
    </ErrorBoundary>
  );
}

export default App;
