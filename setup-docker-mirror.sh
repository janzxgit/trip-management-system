#!/bin/bash

# Docker镜像加速器设置脚本
# 适用于macOS Docker Desktop

echo "🚀 设置Docker国内镜像加速器"

# 检查Docker Desktop是否运行
if ! docker info &> /dev/null; then
    echo "❌ Docker守护进程未运行，请先启动Docker Desktop"
    exit 1
fi

# 备份原有配置
BACKUP_FILE="$HOME/.docker/daemon.json.backup.$(date +%Y%m%d%H%M%S)"
if [ -f "$HOME/.docker/daemon.json" ]; then
    cp "$HOME/.docker/daemon.json" "$BACKUP_FILE"
    echo "📦 已备份原有配置到: $BACKUP_FILE"
fi

# 复制镜像加速器配置
cp docker-daemon.json "$HOME/.docker/daemon.json"

if [ $? -eq 0 ]; then
    echo "✅ 镜像加速器配置已应用"
    echo "🔄 请重启Docker Desktop使配置生效"
    echo "💡 重启后再次运行: ./build-docker.sh"
    echo ""
    echo "📝 如果仍然遇到网络问题，可以尝试:"
    echo "   1. 使用更稳定的镜像源: ./build-docker.sh --mirror aliyun"
    echo "   2. 使用离线构建模式: ./build-docker.sh --offline"
    echo "   3. 直接使用现有服务器: http://localhost:8000"
else
    echo "❌ 配置应用失败，请手动操作:"
    echo "1. 打开Docker Desktop"
    echo "2. 进入Preferences -> Docker Engine"
    echo "3. 添加镜像加速器地址"
fi

# 显示当前配置
echo "\n📋 当前镜像加速器配置:"
cat "$HOME/.docker/daemon.json"