#!/bin/bash

# PDF电子盖章系统部署脚本
# 使用方法: ./deploy.sh your-server-ip username

SERVER_IP=$1
USERNAME=$2
REMOTE_PATH="/var/www/pdf-stamp"

if [ -z "$SERVER_IP" ] || [ -z "$USERNAME" ]; then
    echo "使用方法: ./deploy.sh <服务器IP> <用户名>"
    echo "示例: ./deploy.sh 192.168.1.100 ubuntu"
    exit 1
fi

echo "=== 开始部署 PDF 电子盖章系统 ==="
echo "服务器: $SERVER_IP"
echo "用户: $USERNAME"
echo "部署路径: $REMOTE_PATH"
echo ""

# 1. 构建生产版本
echo ">>> 步骤 1/4: 构建生产版本..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ 构建失败"
    exit 1
fi
echo "✅ 构建完成"
echo ""

# 2. 在服务器上创建目录
echo ">>> 步骤 2/4: 在服务器上创建目录..."
ssh $USERNAME@$SERVER_IP "sudo mkdir -p $REMOTE_PATH && sudo chown -R \$USER:\$USER $REMOTE_PATH"
if [ $? -ne 0 ]; then
    echo "❌ 创建目录失败"
    exit 1
fi
echo "✅ 目录创建完成"
echo ""

# 3. 上传文件
echo ">>> 步骤 3/4: 上传文件到服务器..."
rsync -avz --delete dist/ $USERNAME@$SERVER_IP:$REMOTE_PATH/
if [ $? -ne 0 ]; then
    echo "❌ 上传失败"
    exit 1
fi
echo "✅ 文件上传完成"
echo ""

# 4. 配置 Nginx
echo ">>> 步骤 4/4: 配置 Nginx..."
ssh $USERNAME@$SERVER_IP << 'ENDSSH'
# 检查 Nginx 是否安装
if ! command -v nginx &> /dev/null; then
    echo "安装 Nginx..."
    sudo apt update
    sudo apt install nginx -y
fi

# 创建 Nginx 配置
sudo tee /etc/nginx/sites-available/pdf-stamp > /dev/null << 'EOF'
server {
    listen 80;
    server_name _;
    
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
    
    # Gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
    gzip_min_length 1000;
}
EOF

# 启用站点
sudo ln -sf /etc/nginx/sites-available/pdf-stamp /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx

# 配置防火墙
if command -v ufw &> /dev/null; then
    sudo ufw allow 'Nginx Full'
fi

echo "✅ Nginx 配置完成"
ENDSSH

if [ $? -ne 0 ]; then
    echo "❌ Nginx 配置失败"
    exit 1
fi

echo ""
echo "=== 部署完成 ==="
echo "✅ 应用已成功部署到服务器"
echo ""
echo "访问地址: http://$SERVER_IP"
echo ""
echo "默认登录凭据:"
echo "  用户名: admin"
echo "  密码: hairui"
echo "  验证码: KQ"
echo ""
echo "如需配置域名和 HTTPS，请参考 deploy-guide.md"
