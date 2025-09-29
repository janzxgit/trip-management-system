#!/bin/bash

# 出差管理系统Docker构建脚本（完全离线版）
TAG="${1:-latest}"
IMAGE_NAME="trip-management-system:$TAG"

echo "🚀 开始构建出差管理系统Docker镜像（离线版）"
echo "镜像名称: $IMAGE_NAME"
echo "构建时间: $(date)"

# 检查Docker是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker未安装，请先安装Docker Desktop"
    exit 1
fi

# 检查Docker守护进程是否运行
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker守护进程未运行，请先启动Docker Desktop"
    exit 1
fi

# 检查alpine镜像是否可用
echo "🔍 检查基础镜像可用性..."
if docker image inspect alpine:3.18 > /dev/null 2>&1; then
    echo "✅ Alpine基础镜像已存在"
else
    echo "❌ Alpine基础镜像不存在，请先拉取镜像:"
    echo "   docker pull alpine:3.18"
    echo "或者使用以下命令尝试拉取:"
    echo "   docker pull --platform linux/amd64 alpine:3.18"
    exit 1
fi

echo "📦 正在构建离线版镜像..."

# 使用离线版Dockerfile构建
if docker build -f Dockerfile.offline -t "$IMAGE_NAME" .; then
    echo "✅ 离线版镜像构建成功!"
    
    # 显示镜像信息
    echo ""
    echo "📊 镜像信息:"
    docker images "$IMAGE_NAME"
    
    echo ""
    echo "🚀 使用说明:"
    echo "   1. 运行容器: docker run -d -p 8080:80 --name trip-management $IMAGE_NAME"
    echo "   2. 访问应用: http://localhost:8080"
    echo "   3. 使用Docker Compose: docker-compose up -d"
    echo "   4. 查看日志: docker logs trip-management"
    
    echo ""
    echo "💡 镜像特点:"
    echo "   - 基于Alpine Linux，体积小巧"
    echo "   - 完全离线构建，无需网络连接"
    echo "   - 包含Nginx服务器"
    echo "   - 支持健康检查"
    
else
    echo "❌ 镜像构建失败"
    echo ""
    echo "🔧 故障排除:"
    echo "   1. 确保已拉取基础镜像: docker pull alpine:3.18"
    echo "   2. 或者直接访问现有服务器: http://localhost:8000"
    exit 1
fi