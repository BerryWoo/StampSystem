# REQ-1: 用户验证模块

**优先级**：P1
**状态**：待开发

## 背景

当前系统无任何身份验证机制，任何人访问页面即可执行盖章操作。需要加入用户验证模块，防止未授权的盖章行为。

## 设计方案

### 核心思路

- 纯前端验证，**不依赖后端服务**
- 用户在 `.env` 文件中配置**明文**用户名和密码
- **构建时**由 Vite 自动将明文密码转为 SHA-256 哈希注入代码
- 构建产物中只包含哈希值，**不含明文密码**
- 运行时对用户输入做哈希后与构建注入的哈希值比对

### 安全说明

> 此方案适用于内部团队或可信网络环境下的访问控制，**不适用于高安全场景**。
> 凭证哈希会被编译到前端 JS 中，技术上可被逆向获取。其目的是防止随手访问，而非防御专业攻击。

## 实现方案

### 1. 环境变量配置

部署前在 `.env` 文件中配置（直接写明文密码即可）：

```env
# 是否启用认证（true/false）
VITE_ENABLE_AUTH=true

# 用户名
VITE_AUTH_USERNAME=admin

# 密码（明文，构建时会自动转为哈希）
VITE_AUTH_PASSWORD=mypassword123
```

### 2. 构建时自动哈希

在 `vite.config.ts` 中读取明文密码，计算 SHA-256 哈希后通过 `define` 注入：

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const passwordHash = process.env.VITE_AUTH_PASSWORD
  ? createHash('sha256').update(process.env.VITE_AUTH_PASSWORD).digest('hex')
  : '';

export default defineConfig({
  plugins: [react()],
  define: {
    __AUTH_PASSWORD_HASH__: JSON.stringify(passwordHash),
    __AUTH_USERNAME__: JSON.stringify(process.env.VITE_AUTH_USERNAME || 'admin'),
    __AUTH_ENABLED__: JSON.stringify(process.env.VITE_ENABLE_AUTH !== 'false'),
  },
  // ... 其余现有配置
});
```

构建后产物中只会出现哈希值字符串，明文密码不会出现在 JS 中。

### 3. 认证流程

```
用户输入用户名+密码
        │
        ▼
  前端对密码做 SHA-256 哈希
        │
        ▼
  比对用户名 === __AUTH_USERNAME__
  比对哈希值 === __AUTH_PASSWORD_HASH__
        │
   ┌────┴────┐
   │         │
 匹配      不匹配
   │         │
   ▼         ▼
 生成      显示错误
 session    提示
 token
   │
   ▼
 存入内存
 跳转主页
```

### 4. 会话管理

- 登录成功后生成随机 Session Token（`crypto.randomUUID()`），存于内存（`useStore`）
- **不持久化到 localStorage / sessionStorage**，刷新页面需重新登录
- 提供「记住登录状态」选项：勾选后存入 `sessionStorage`，关闭浏览器标签后失效
- 页面加载时检查内存中的 session，无则显示登录页

### 5. 认证禁用

当 `VITE_ENABLE_AUTH=false` 时：

- 跳过登录页，直接进入主应用
- 不显示登出按钮
- Store 中 `isAuthenticated` 默认为 `true`

## 新增文件

```
src/
├── components/
│   └── LoginPage.tsx          # 登录页面组件
├── hooks/
│   └── useAuth.ts             # 认证 hook（会话管理）
├── services/
│   └── authService.ts         # SHA-256 哈希计算 + 凭证比对
```

### authService.ts 核心逻辑

```ts
declare const __AUTH_USERNAME__: string;
declare const __AUTH_PASSWORD_HASH__: string;
declare const __AUTH_ENABLED__: boolean;

function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  return crypto.subtle.digest('SHA-256', msgBuffer).then((hashBuffer) => {
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  });
}

export function isAuthEnabled(): boolean {
  return __AUTH_ENABLED__;
}

export async function verifyCredentials(username: string, password: string): Promise<boolean> {
  if (!__AUTH_ENABLED__) return true;

  const inputHash = await sha256(password);
  return username === __AUTH_USERNAME__ && inputHash === __AUTH_PASSWORD_HASH__;
}
```

### 类型声明（追加到 `src/env.d.ts`）

```ts
declare const __AUTH_USERNAME__: string;
declare const __AUTH_PASSWORD_HASH__: string;
declare const __AUTH_ENABLED__: boolean;
```

### Store 扩展

在 `useStore.ts` 中新增：

```ts
interface AuthState {
  isAuthenticated: boolean;
  sessionToken: string | null;

  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}
```

### App.tsx 路由守卫

```tsx
// 伪代码
if (!isAuthEnabled() || isAuthenticated) {
  return <MainLayout />; // 主应用
} else {
  return <LoginPage />; // 登录页
}
```

## 登录页面 UI

```
┌────────────────────────────────────┐
│                                    │
│         PDF 电子盖章系统            │
│                                    │
│   ┌────────────────────────────┐   │
│   │  请输入用户名               │   │
│   └────────────────────────────┘   │
│   ┌────────────────────────────┐   │
│   │  请输入密码                 │   │
│   └────────────────────────────┘   │
│                                    │
│   [ ] 记住登录状态                  │
│                                    │
│   ┌────────────────────────────┐   │
│   │          登  录             │   │
│   └────────────────────────────┘   │
│                                    │
│        用户名或密码错误              │
│                                    │
└────────────────────────────────────┘
```

- 居中卡片布局，宽度 400px
- 深色模式适配
- 中英文国际化
- 登录按钮含 loading 状态，防止重复提交

## i18n 新增键

```json
{
  "auth": {
    "title": "PDF 电子盖章系统",
    "username": "用户名",
    "usernamePlaceholder": "请输入用户名",
    "password": "密码",
    "passwordPlaceholder": "请输入密码",
    "loginButton": "登录",
    "logout": "退出登录",
    "loginFailed": "用户名或密码错误",
    "rememberMe": "记住登录状态"
  }
}
```

## 环境变量汇总

| 变量名               | 说明         | 默认值  |
| -------------------- | ------------ | ------- |
| `VITE_ENABLE_AUTH`   | 是否启用认证 | `true`  |
| `VITE_AUTH_USERNAME` | 登录用户名   | `admin` |
| `VITE_AUTH_PASSWORD` | 登录密码     | 空      |

## 部署步骤

```bash
# 1. 编辑 .env 文件，填入用户名和明文密码
echo "VITE_ENABLE_AUTH=true" >> .env
echo "VITE_AUTH_USERNAME=admin" >> .env
echo "VITE_AUTH_PASSWORD=your_password" >> .env

# 2. 构建（自动将密码转为哈希）
npm run build

# 3. 部署 dist/ 目录到任意静态服务器
```

## 验证标准

- [ ] 启用认证时，未登录用户无法访问主页面
- [ ] 正确用户名 + 密码可成功登录
- [ ] 错误凭证登录失败，显示错误提示
- [ ] 构建产物中不含明文密码（仅包含 SHA-256 哈希）
- [ ] 登出后清除会话并跳转至登录页
- [ ] 刷新页面后需重新登录（未勾选记住时）
- [ ] 勾选「记住登录状态」后关闭标签重新打开无需重新登录
- [ ] 禁用认证（`VITE_ENABLE_AUTH=false`）时直接进入主页面
- [ ] 登录页支持中英文和深色模式
- [ ] `npm run build` 通过
