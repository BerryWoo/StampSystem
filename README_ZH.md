# PDF 电子印章系统

[English](README.md)

一个现代化的 PDF 电子盖章 Web 应用。上传 PDF 文件，通过实时预览配置印章效果，一键下载盖章后的文件——所有操作均在浏览器中完成，无需后端服务。

## 功能特性

### PDF 管理

- 单个或多个 PDF 上传，支持拖拽
- 自动检测加密 PDF 并提示输入密码
- 批量处理，ZIP 打包下载

### 印章模式

- **骑缝章** — 将印章分割跨页，防篡改
  - 全部页面 / 单页 / 双页 / 随机页模式
  - 可配置最大分割数、左/右位置、垂直偏移
- **普通印章** — 在指定页面放置印章
  - 首页 / 末页 / 全部页面 / 自定义位置
  - 在预览区点击添加多个印章到不同页面
  - 印章列表管理（查看、删除单个印章）

### 印章属性

- 大小（mm）、旋转角度（-180° ~ 180°）、透明度（0% ~ 100%）
- 叠加模式：印章在文字上方或下方

### 界面与体验

- 深色模式，自动检测系统偏好
- 中英文切换
- 响应式设计，适配移动端
- 键盘快捷键（翻页、撤销/重做、盖章）
- 可选登录认证

## 技术栈

| 分类      | 技术                                 |
| --------- | ------------------------------------ |
| 框架      | React 18 + TypeScript                |
| UI 组件库 | Ant Design 5                         |
| PDF 预览  | pdf.js (pdfjs-dist)                  |
| PDF 编辑  | pdf-lib                              |
| 状态管理  | Zustand                              |
| 国际化    | i18next + react-i18next              |
| 构建工具  | Vite 5                               |
| 测试      | Vitest、Playwright                   |
| 代码质量  | ESLint、Prettier、Husky、lint-staged |
| 部署      | Docker (Nginx)、GitHub Actions CI/CD |

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装与运行

```bash
npm install
npm run dev
```

访问 http://localhost:5173

### 生产构建

```bash
npm run build
```

### 可用脚本

| 命令                    | 说明                        |
| ----------------------- | --------------------------- |
| `npm run dev`           | 启动开发服务器              |
| `npm run build`         | 类型检查 + 生产构建         |
| `npm run preview`       | 预览生产构建                |
| `npm run lint`          | 运行 ESLint                 |
| `npm run lint:fix`      | 自动修复 ESLint 问题        |
| `npm run format`        | Prettier 格式化             |
| `npm run typecheck`     | TypeScript 类型检查         |
| `npm run test`          | 运行单元测试 (Vitest)       |
| `npm run test:watch`    | 监听模式测试                |
| `npm run test:coverage` | 测试覆盖率                  |
| `npm run test:e2e`      | E2E 端到端测试 (Playwright) |

## 使用说明

1. **上传 PDF** — 点击或拖拽 PDF 文件到上传区域
2. **选择印章** — 从印章库选择或上传自定义印章
3. **配置模式** — 启用骑缝章和/或普通印章，设置参数
4. **调整属性** — 设置大小、旋转角度、透明度
5. **预览** — 实时预览 PDF 和印章效果；在预览区点击放置自定义印章
6. **盖章** — 点击"开始盖章"按钮生成并下载文件

## 印章库

默认印章配置在 `public/stamps/config.json` 中：

```json
[
  { "name": "Demo Official Seal", "file": "demo-official.png" },
  { "name": "Demo Signature", "file": "demo-signature.png" }
]
```

添加自定义印章：将 PNG 图片（建议透明背景）放入 `public/stamps/` 目录，并更新 `config.json`。

## 登录认证

应用支持可选的登录认证功能。启用后，用户必须输入用户名和密码才能访问应用。

### 启用认证

1. 复制 `.env.example` 为 `.env`
2. 设置以下变量：

```bash
VITE_ENABLE_AUTH=true
VITE_AUTH_USERNAME=admin
VITE_AUTH_PASSWORD=你的密码
```

> **说明：** 密码在**构建时通过 SHA-256 哈希**处理——构建产物中不会包含明文密码。用户在登录页输入明文密码后，客户端会将其哈希并与构建时的哈希值进行比对。

3. 重新构建应用：

```bash
npm run build
```

### 关闭认证

将 `VITE_ENABLE_AUTH` 设为 `false` 或删除该变量即可，登录页将被跳过。

## 环境变量

复制 `.env.example` 为 `.env` 并修改：

| 变量                    | 默认值                      | 说明                                     |
| ----------------------- | --------------------------- | ---------------------------------------- |
| `VITE_APP_TITLE`        | PDF Electronic Stamp System | 应用标题                                 |
| `VITE_DEFAULT_LANGUAGE` | zh                          | 默认语言 (zh/en)                         |
| `VITE_ENABLE_AUTH`      | false                       | 启用登录认证                             |
| `VITE_AUTH_USERNAME`    | admin                       | 认证用户名（需 `VITE_ENABLE_AUTH=true`） |
| `VITE_AUTH_PASSWORD`    | —                           | 认证密码，构建时哈希（需启用认证）       |
| `VITE_PDF_WORKER_URL`   | —                           | 自定义 PDF.js Worker URL                 |
| `VITE_STAMPS_DIR`       | /stamps                     | 印章资源目录                             |

## 部署

### Docker（推荐）

```bash
docker compose up -d --build
```

应用将运行在 http://localhost:8080。

使用自定义印章时，挂载卷：

```bash
docker run -d -p 8080:80 -v ./custom-stamps:/usr/share/nginx/html/stamps:ro pdf-stamp-web
```

### Nginx（静态托管）

```bash
npm run build
# 将 dist/ 目录部署到 Web 服务器
```

### 一键部署（Ubuntu）

```bash
chmod +x pdf-stamp.sh
sudo ./pdf-stamp.sh deploy <服务器IP> <用户名>
```

## 项目结构

```
├── public/
│   └── stamps/                  # 印章图片及配置
├── src/
│   ├── components/
│   │   ├── control-panel/       # 左侧面板（文件上传、印章配置）
│   │   │   ├── FileUpload.tsx
│   │   │   ├── SeamStampConfig.tsx
│   │   │   ├── NormalStampConfig.tsx
│   │   │   ├── StampPropertyConfig.tsx
│   │   │   └── StampManager.tsx
│   │   ├── PDFPreview.tsx       # PDF 预览及坐标拾取
│   │   ├── ErrorBoundary.tsx
│   │   └── LoginPage.tsx
│   ├── config/                  # 运行时配置及环境变量
│   ├── hooks/                   # 自定义 React Hooks
│   ├── i18n/                    # 国际化配置及语言文件
│   │   └── locales/
│   │       ├── en.json
│   │       └── zh.json
│   ├── services/                # 认证与印章服务
│   ├── store/                   # Zustand 状态管理
│   ├── utils/                   # PDF 处理引擎
│   │   └── pdfProcessor.ts
│   ├── types.ts                 # TypeScript 类型定义
│   ├── App.tsx
│   └── main.tsx
├── e2e/                         # Playwright E2E 测试
├── scripts/                     # 工具脚本
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
└── vite.config.ts
```

## 浏览器支持

Chrome 80+、Firefox 75+、Safari 13+、Edge 80+

## 参与贡献

请参阅 [CONTRIBUTING.md](CONTRIBUTING.md) 了解开发环境搭建、代码规范和 PR 流程。

## 更新日志

请参阅 [CHANGELOG.md](CHANGELOG.md) 了解版本历史。

## 许可证

[MIT](LICENSE)
