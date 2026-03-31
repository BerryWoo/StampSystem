#!/bin/bash

# PDF电子盖章系统更新脚本
# 使用方法: ./update.sh your-server-ip username

SERVER_IP=$1
USERNAME=$2
REMOTE_PATH="/var/www/pdf-stamp"

if [ -z "$SERVER_IP" ] || [ -z "$USERNAME" ]; then
    echo "使用方法: ./update.sh <服务器IP> <用户名>"
    echo "示例: ./update.sh 192.168.1.100 ubuntu"
    exit 1
fi

echo "=== 开始更新 PDF 电子盖章系统 ==="
echo "服务器: $SERVER_IP"
echo "用户: $USERNAME"
echo ""

# 1. 重新构建
echo ">>> 步骤 1/2: 重新构建生产版本..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ 构建失败"
    exit 1
fi
echo "✅ 构建完成"
echo ""

# 2. 上传并更新
echo ">>> 步骤 2/2: 上传文件到服务器..."
rsync -avz --delete dist/ $USERNAME@$SERVER_IP:$REMOTE_PATH/
if [ $? -ne 0 ]; then
    echo "❌ 上传失败"
    exit 1
fi

# 清理 Nginx 缓存（如果有）
ssh $USERNAME@$SERVER_IP "sudo nginx -s reload" 2>/dev/null

echo ""
echo "=== 更新完成 ==="
echo "✅ 应用已成功更新"
echo ""
echo "访问地址: http://$SERVER_IP"
