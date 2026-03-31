# Ubuntu 服务器部署检查清单

## 部署前准备

### 本地机器
- [ ] 已安装 Node.js 18+
- [ ] 已安装 npm
- [ ] 项目已通过测试（npm run build 成功）
- [ ] 有服务器的 SSH 访问权限

### 服务器要求
- [ ] Ubuntu 18.04+ 或其他 Linux 发行版
- [ ] 至少 1GB 内存
- [ ] 至少 10GB 磁盘空间
- [ ] 开放 80 端口（HTTP）
- [ ] （可选）开放 443 端口（HTTPS）

## 快速部署步骤

### 1. 快速部署（推荐新手）

```bash
# 在本地项目目录执行
chmod +x deploy.sh
./deploy.sh 192.168.1.100 ubuntu
```

### 2. 手动部署步骤

#### 步骤 1: 构建生产版本
```bash
npm run build
```

#### 步骤 2: 上传到服务器
```bash
# 方法 1: 使用 scp
scp -r dist/* ubuntu@192.168.1.100:/tmp/pdf-stamp/

# 方法 2: 使用 rsync（推荐）
rsync -avz dist/ ubuntu@192.168.1.100:/tmp/pdf-stamp/
```

#### 步骤 3: SSH 登录服务器
```bash
ssh ubuntu@192.168.1.100
```

#### 步骤 4: 安装 Nginx
```bash
sudo apt update
sudo apt install nginx -y
```

#### 步骤 5: 移动文件到 web 目录
```bash
sudo mkdir -p /var/www/pdf-stamp
sudo mv /tmp/pdf-stamp/* /var/www/pdf-stamp/
sudo chown -R www-data:www-data /var/www/pdf-stamp
sudo chmod -R 755 /var/www/pdf-stamp
```

#### 步骤 6: 配置 Nginx
```bash
sudo nano /etc/nginx/sites-available/pdf-stamp
```

粘贴以下内容：
```nginx
server {
    listen 80;
    server_name _;
    
    root /var/www/pdf-stamp;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

#### 步骤 7: 启用站点
```bash
sudo ln -s /etc/nginx/sites-available/pdf-stamp /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
```

#### 步骤 8: 配置防火墙
```bash
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

#### 步骤 9: 测试访问
浏览器访问：http://192.168.1.100

## 部署后检查

- [ ] 可以通过浏览器访问
- [ ] 登录功能正常（admin / hairui / KQ）
- [ ] 可以上传 PDF 文件
- [ ] 可以预览 PDF
- [ ] 可以选择印章
- [ ] 可以执行盖章操作
- [ ] 可以下载处理后的文件

## 常见问题排查

### 1. 无法访问网站
```bash
# 检查 Nginx 状态
sudo systemctl status nginx

# 检查端口
sudo netstat -tulpn | grep :80

# 查看 Nginx 错误日志
sudo tail -f /var/log/nginx/error.log
```

### 2. 403 Forbidden
```bash
# 检查文件权限
ls -la /var/www/pdf-stamp

# 修复权限
sudo chown -R www-data:www-data /var/www/pdf-stamp
sudo chmod -R 755 /var/www/pdf-stamp
```

### 3. 404 Not Found
```bash
# 检查文件是否存在
ls -la /var/www/pdf-stamp/index.html

# 检查 Nginx 配置
sudo nginx -t
```

### 4. 防火墙问题
```bash
# 检查防火墙状态
sudo ufw status

# 允许 HTTP
sudo ufw allow 80/tcp

# 临时关闭防火墙（仅用于测试）
sudo ufw disable
```

## 更新应用

```bash
# 在本地项目目录执行
chmod +x update.sh
./update.sh 192.168.1.100 ubuntu
```

## 配置域名（可选）

1. 在域名服务商处添加 A 记录指向服务器 IP
2. 修改 Nginx 配置中的 server_name
3. 重启 Nginx

## 配置 HTTPS（可选）

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx -y

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期测试
sudo certbot renew --dry-run
```

## 备份建议

定期备份以下内容：
- `/var/www/pdf-stamp/` （应用文件）
- `/etc/nginx/sites-available/pdf-stamp` （Nginx 配置）

## 安全建议

1. 定期更新系统：`sudo apt update && sudo apt upgrade`
2. 定期更新 Nginx：`sudo apt install nginx`
3. 启用防火墙
4. 配置 HTTPS
5. 定期查看访问日志
6. 限制文件上传大小（如果需要）

## 性能监控

```bash
# 查看系统资源
htop

# 查看 Nginx 访问统计
sudo tail -f /var/log/nginx/access.log

# 查看磁盘使用
df -h
```

## 获取帮助

如有问题，请查看：
1. [deploy-guide.md](./deploy-guide.md) - 详细部署指南
2. Nginx 日志：`/var/log/nginx/`
3. 系统日志：`/var/log/syslog`
