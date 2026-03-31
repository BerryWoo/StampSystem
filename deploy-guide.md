# Ubuntu 服务器部署指南

## 方案一：使用 Nginx 托管静态文件（推荐）

### 1. 本地构建生产版本

在本地开发机器上执行：

```bash
npm run build
```

构建完成后会生成 `dist` 目录。

### 2. 准备服务器环境

SSH 登录到 Ubuntu 服务器：

```bash
ssh username@your-server-ip
```

安装 Nginx：

```bash
sudo apt update
sudo apt install nginx -y
```

### 3. 上传文件到服务器

在本地机器上，使用 scp 或 rsync 上传 dist 目录：

**使用 scp：**
```bash
scp -r dist/* username@your-server-ip:/var/www/pdf-stamp/
```

**使用 rsync（推荐，支持增量更新）：**
```bash
rsync -avz dist/ username@your-server-ip:/var/www/pdf-stamp/
```

或者在服务器上创建目录：

```bash
sudo mkdir -p /var/www/pdf-stamp
sudo chown -R $USER:$USER /var/www/pdf-stamp
```

### 4. 配置 Nginx

创建 Nginx 配置文件：

```bash
sudo nano /etc/nginx/sites-available/pdf-stamp
```

粘贴以下配置：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为你的域名或服务器IP
    
    root /var/www/pdf-stamp;
    index index.html;
    
    # 支持前端路由
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # 禁止访问隐藏文件
    location ~ /\. {
        deny all;
    }
}
```

启用站点配置：

```bash
sudo ln -s /etc/nginx/sites-available/pdf-stamp /etc/nginx/sites-enabled/
```

测试 Nginx 配置：

```bash
sudo nginx -t
```

重启 Nginx：

```bash
sudo systemctl restart nginx
sudo systemctl enable nginx
```

### 5. 配置防火墙

```bash
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### 6. 访问应用

浏览器访问：
- http://your-server-ip
- 或 http://your-domain.com

## 方案二：使用 Vite Preview 模式（适合测试）

### 1. 安装 Node.js

在 Ubuntu 服务器上：

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

### 2. 上传项目文件

上传整个项目到服务器：

```bash
rsync -avz --exclude 'node_modules' ./ username@your-server-ip:/home/username/pdf-stamp-web/
```

### 3. 安装依赖并构建

在服务器上：

```bash
cd /home/username/pdf-stamp-web
npm install
npm run build
```

### 4. 安装 PM2

```bash
sudo npm install -g pm2
```

### 5. 创建 PM2 配置文件

创建 `ecosystem.config.js`：

```javascript
module.exports = {
  apps: [{
    name: 'pdf-stamp',
    script: 'npm',
    args: 'run preview',
    env: {
      PORT: 5173
    }
  }]
}
```

修改 `package.json` 中的 preview 脚本：

```json
"preview": "vite preview --host 0.0.0.0 --port 5173"
```

### 6. 启动应用

```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 7. 配置 Nginx 反向代理

创建 Nginx 配置：

```bash
sudo nano /etc/nginx/sites-available/pdf-stamp
```

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

启用并重启：

```bash
sudo ln -s /etc/nginx/sites-available/pdf-stamp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 配置 HTTPS（可选但推荐）

### 使用 Let's Encrypt

安装 Certbot：

```bash
sudo apt install certbot python3-certbot-nginx -y
```

获取证书：

```bash
sudo certbot --nginx -d your-domain.com
```

自动续期：

```bash
sudo certbot renew --dry-run
```

## 更新部署

### 方案一更新（静态文件）

本地重新构建：

```bash
npm run build
```

上传到服务器：

```bash
rsync -avz dist/ username@your-server-ip:/var/www/pdf-stamp/
```

### 方案二更新（PM2）

上传新代码：

```bash
rsync -avz --exclude 'node_modules' ./ username@your-server-ip:/home/username/pdf-stamp-web/
```

在服务器上：

```bash
cd /home/username/pdf-stamp-web
npm install
npm run build
pm2 restart pdf-stamp
```

## 常见问题

### 1. 权限问题

```bash
sudo chown -R www-data:www-data /var/www/pdf-stamp
sudo chmod -R 755 /var/www/pdf-stamp
```

### 2. Nginx 403 错误

检查 SELinux 或 AppArmor：

```bash
sudo setenforce 0  # 临时关闭 SELinux
```

### 3. 端口占用

检查端口：

```bash
sudo netstat -tulpn | grep :80
```

### 4. 查看日志

Nginx 日志：

```bash
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log
```

PM2 日志：

```bash
pm2 logs pdf-stamp
```

## 性能优化建议

1. **启用 Gzip 压缩**（Nginx 配置）：

```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
gzip_min_length 1000;
```

2. **配置浏览器缓存**（已在上面配置中包含）

3. **使用 CDN**（可选）

4. **启用 HTTP/2**：

```nginx
listen 443 ssl http2;
```

## 安全建议

1. 定期更新系统和 Nginx
2. 配置防火墙规则
3. 启用 HTTPS
4. 设置文件上传大小限制（如果需要）
5. 定期备份

## 监控（可选）

安装监控工具：

```bash
sudo apt install htop iotop
pm2 install pm2-logrotate
```

---

**推荐使用方案一**（Nginx 托管静态文件），因为：
- 性能更好
- 配置更简单
- 更容易维护
- 适合生产环境
