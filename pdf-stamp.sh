#!/bin/bash

#=============================================================================
# PDF电子盖章系统 - 一键管理脚本
# 
# 使用方法:
#   本地部署: ./pdf-stamp.sh deploy <服务器IP> <用户名>
#   服务器操作: ./pdf-stamp.sh <start|stop|restart|uninstall|status|logs>
#
# 示例:
#   ./pdf-stamp.sh deploy 192.168.1.100 ubuntu    # 部署应用到服务器
#   ./pdf-stamp.sh start                           # 启动服务
#   ./pdf-stamp.sh stop                            # 停止服务
#   ./pdf-stamp.sh restart                         # 重启服务
#   ./pdf-stamp.sh status                          # 查看服务状态
#   ./pdf-stamp.sh logs                            # 查看日志
#   ./pdf-stamp.sh uninstall                       # 卸载应用
#=============================================================================

set -e

# 配置
APP_NAME="pdf-stamp"
APP_PORT=5173
APP_PATH="/var/www/pdf-stamp"
NGINX_CONFIG="/etc/nginx/sites-available/${APP_NAME}"
APP_USER="www-data"
PROJECT_NAME="pdf-stamp-web"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印函数
print_banner() {
    echo -e "${BLUE}"
    echo "╔═══════════════════════════════════════════════════════════╗"
    echo "║          PDF电子盖章系统 - 一键管理脚本                  ║"
    echo "║                   v1.4.1                               ║"
    echo "╚═══════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
}

print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查root权限
check_root() {
    if [ "$EUID" -ne 0 ]; then 
        print_error "请使用 sudo 运行此命令"
        exit 1
    fi
}

# 安装系统依赖
install_dependencies() {
    print_info "安装系统依赖..."
    
    # 检查是否有包管理器
    if command -v apt-get &> /dev/null; then
        print_info "使用 apt-get 安装..."
        apt-get update > /dev/null 2>&1
        apt-get install -y nginx rsync curl > /dev/null 2>&1
    elif command -v yum &> /dev/null; then
        print_info "使用 yum 安装..."
        yum install -y nginx rsync curl > /dev/null 2>&1
    elif command -v dnf &> /dev/null; then
        print_info "使用 dnf 安装..."
        dnf install -y nginx rsync curl > /dev/null 2>&1
    else
        print_error "未找到支持的包管理器 (apt/yum/dnf)"
        exit 1
    fi
    
    print_success "依赖安装完成"
}

# 检查命令是否存在，如果不存在则自动安装
check_command() {
    if ! command -v $1 &> /dev/null; then
        if [ "$1" = "nginx" ]; then
            print_warning "Nginx 未安装，正在自动安装..."
            install_dependencies
        else
            print_error "命令 $1 未安装，请先安装"
            exit 1
        fi
    fi
}

# 部署函数
deploy() {
    SERVER_IP=$1
    USERNAME=$2
    
    if [ -z "$SERVER_IP" ] || [ -z "$USERNAME" ]; then
        print_error "使用方法: ./pdf-stamp.sh deploy <服务器IP> <用户名>"
        echo "示例: ./pdf-stamp.sh deploy 192.168.1.100 ubuntu"
        exit 1
    fi
    
    print_banner
    echo -e "${GREEN}开始部署应用到服务器...${NC}"
    echo ""
    echo "服务器: $SERVER_IP"
    echo "用户: $USERNAME"
    echo "路径: $APP_PATH"
    echo ""
    
    # 步骤1: 构建
    print_info "步骤 1/4: 构建生产版本..."
    if npm run build &> /dev/null; then
        print_success "构建完成"
    else
        print_error "构建失败"
        exit 1
    fi
    echo ""
    
    # 步骤2: 创建远程目录
    print_info "步骤 2/4: 在服务器上创建目录..."
    ssh $USERNAME@$SERVER_IP "mkdir -p $APP_PATH && chown -R \$USER:\$USER $APP_PATH"
    print_success "目录创建完成"
    echo ""
    
    # 步骤3: 上传文件
    print_info "步骤 3/4: 上传文件到服务器..."
    rsync -avz --delete dist/ $USERNAME@$SERVER_IP:$APP_PATH/
    print_success "文件上传完成"
    echo ""
    
    # 步骤4: 配置服务器
    print_info "步骤 4/4: 配置服务器环境..."
    ssh $USERNAME@$SERVER_IP << 'ENDSSH'
        # 检查并安装 Nginx
        if ! command -v nginx &> /dev/null; then
            echo "[INFO] 安装 Nginx..."
            sudo apt update > /dev/null 2>&1
            sudo apt install -y nginx > /dev/null 2>&1
        fi
        
        # 创建 Nginx 配置
        sudo tee /etc/nginx/sites-available/pdf-stamp > /dev/null << 'EOF'
server {
    listen 80;
    server_name _;
    
    root /var/www/pdf-stamp;
    index index.html;
    
    # 访问日志
    access_log /var/log/nginx/pdf-stamp-access.log;
    error_log /var/log/nginx/pdf-stamp-error.log;
    
    # 支持前端路由
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }
    
    # 印章文件
    location /stamps/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }
    
    # Gzip压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
    gzip_min_length 1000;
}
EOF
        
        # 启用站点
        sudo ln -sf /etc/nginx/sites-available/pdf-stamp /etc/nginx/sites-enabled/
        sudo rm -f /etc/nginx/sites-enabled/default
        
        # 测试并重启
        if sudo nginx -t; then
            sudo systemctl restart nginx
            sudo systemctl enable nginx
            echo "[SUCCESS] Nginx 配置完成并已启动"
        else
            echo "[ERROR] Nginx 配置测试失败"
            exit 1
        fi
        
        # 配置防火墙
        if command -v ufw &> /dev/null; then
            sudo ufw allow 'Nginx Full' > /dev/null 2>&1
        fi
        
        echo "[SUCCESS] 服务器环境配置完成"
ENDSSH
    
    if [ $? -eq 0 ]; then
        print_success "部署完成!"
    else
        print_error "部署失败"
        exit 1
    fi
    
    echo ""
    echo "╔═══════════════════════════════════════════════════════════╗"
    echo "║                      部署完成!                           ║"
    echo "╠═══════════════════════════════════════════════════════════╣"
    echo "║  访问地址: http://$SERVER_IP                        ║"
    echo "║                                                           ║"
    echo "║  默认登录:                                                ║"
    echo "║    用户名: admin                                          ║"
    echo "║    密码: hairui                                           ║"
    echo "║    验证码: KQ                                             ║"
    echo "╚═══════════════════════════════════════════════════════════╝"
    echo ""
}

# 启动函数
start() {
    check_root
    check_command nginx
    
    if systemctl is-active --quiet nginx; then
        print_success "Nginx 服务正在运行"
        
        # 检查应用是否可访问
        if curl -s -o /dev/null -w "%{http_code}" http://localhost | grep -q "200"; then
            print_success "应用已正常运行于 http://localhost"
        else
            print_warning "Nginx 运行中但应用可能未正确部署"
            print_info "请检查: ls -la $APP_PATH"
        fi
    else
        print_info "启动 Nginx 服务..."
        systemctl start nginx
        systemctl enable nginx
        print_success "Nginx 服务已启动"
    fi
}

# 停止函数
stop() {
    check_root
    check_command nginx
    
    if systemctl is-active --quiet nginx; then
        print_info "停止 Nginx 服务..."
        systemctl stop nginx
        print_success "Nginx 服务已停止"
    else
        print_warning "Nginx 服务未运行"
    fi
}

# 重启函数
restart() {
    check_root
    check_command nginx
    
    print_info "重启 Nginx 服务..."
    systemctl restart nginx
    print_success "Nginx 服务已重启"
}

# 状态函数
status() {
    echo ""
    print_banner
    echo ""
    
    if systemctl is-active --quiet nginx; then
        print_success "Nginx 服务: 运行中"
    else
        print_error "Nginx 服务: 未运行"
    fi
    
    echo ""
    
    # 检查应用文件
    if [ -d "$APP_PATH" ]; then
        print_success "应用目录: $APP_PATH"
        FILE_COUNT=$(find $APP_PATH -type f | wc -l)
        print_info "文件数量: $FILE_COUNT"
    else
        print_error "应用目录: 不存在"
    fi
    
    echo ""
    
    # 显示最近访问
    if [ -f "/var/log/nginx/pdf-stamp-access.log" ]; then
        print_info "最近访问 (最后5条):"
        tail -5 /var/log/nginx/pdf-stamp-access.log 2>/dev/null | while read line; do
            echo "  $line"
        done
    fi
    
    echo ""
}

# 日志函数
logs() {
    check_command nginx
    
    if [ -f "/var/log/nginx/pdf-stamp-access.log" ]; then
        print_info "访问日志 (最后20条, Ctrl+C 退出):"
        tail -f -n 20 /var/log/nginx/pdf-stamp-access.log
    else
        print_error "日志文件不存在"
    fi
}

# 卸载函数
uninstall() {
    check_root
    
    print_banner
    echo ""
    print_warning "警告: 此操作将删除以下内容:"
    echo "  - 应用文件: $APP_PATH"
    echo "  - Nginx 配置: $NGINX_CONFIG"
    echo "  - 日志文件"
    echo ""
    
    read -p "确认卸载? (yes/no): " confirm
    
    if [ "$confirm" != "yes" ]; then
        print_info "取消卸载"
        exit 0
    fi
    
    echo ""
    print_info "开始卸载..."
    
    # 停止服务
    if systemctl is-active --quiet nginx; then
        print_info "停止 Nginx 服务..."
        systemctl stop nginx
        systemctl disable nginx
    fi
    
    # 删除应用目录
    if [ -d "$APP_PATH" ]; then
        print_info "删除应用目录..."
        rm -rf $APP_PATH
        print_success "应用目录已删除"
    fi
    
    # 删除 Nginx 配置
    if [ -f "$NGINX_CONFIG" ]; then
        print_info "删除 Nginx 配置..."
        rm -f $NGINX_CONFIG
        rm -f /etc/nginx/sites-enabled/pdf-stamp
        print_success "Nginx 配置已删除"
    fi
    
    # 删除日志
    rm -f /var/log/nginx/pdf-stamp-*.log
    
    # 测试 Nginx
    nginx -t > /dev/null 2>&1
    
    print_success "卸载完成!"
}

# 帮助函数
show_help() {
    print_banner
    echo ""
    echo "使用方法:"
    echo ""
    echo -e "  ${GREEN}本地构建并部署到服务器:${NC}"
    echo "    ./pdf-stamp.sh deploy <服务器IP> <用户名>"
    echo "    示例: ./pdf-stamp.sh deploy 192.168.1.100 ubuntu"
    echo ""
    echo -e "  ${GREEN}服务器管理命令:${NC} (需要sudo)"
    echo "    sudo ./pdf-stamp.sh install    - 一键安装所有依赖 (Nginx等)"
    echo "    sudo ./pdf-stamp.sh start     - 启动服务"
    echo "    sudo ./pdf-stamp.sh stop      - 停止服务"
    echo "    sudo ./pdf-stamp.sh restart   - 重启服务"
    echo "    sudo ./pdf-stamp.sh status    - 查看状态"
    echo "    sudo ./pdf-stamp.sh logs      - 查看日志"
    echo "    sudo ./pdf-stamp.sh uninstall - 卸载应用"
    echo ""
    echo -e "  ${GREEN}其他:${NC}"
    echo "    ./pdf-stamp.sh help          - 显示帮助"
    echo ""
}

# 安装依赖函数
install() {
    check_root
    print_banner
    echo ""
    print_info "开始安装系统依赖..."
    echo ""
    install_dependencies
    echo ""
    print_success "所有依赖安装完成!"
}

# 主程序
case "$1" in
    deploy)
        deploy $2 $3
        ;;
    install)
        install
        ;;
    start)
        start
        ;;
    stop)
        stop
        ;;
    restart)
        restart
        ;;
    status)
        status
        ;;
    logs)
        logs
        ;;
    uninstall)
        uninstall
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        print_banner
        echo ""
        print_error "未知命令: $1"
        echo ""
        show_help
        exit 1
        ;;
esac
