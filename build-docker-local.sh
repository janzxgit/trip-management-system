#!/bin/bash

# 出差管理系统Docker构建脚本（完全本地版）
TAG="${1:-latest}"
IMAGE_NAME="trip-management-system:$TAG"

echo "🚀 开始构建出差管理系统Docker镜像（本地版）"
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

# 检查本地nginx镜像是否可用
echo "🔍 检查本地nginx镜像..."
if docker image inspect nginx:latest > /dev/null 2>&1; then
    echo "✅ 本地nginx镜像已存在，可以使用"
else
    echo "❌ 本地nginx镜像不存在"
    echo "📋 您本地可用的镜像有:"
    docker images --format "table {{.Repository}}:{{.Tag}}\t{{.Size}}" | head -10
    echo ""
    echo "💡 请选择一个可用的镜像修改Dockerfile.local中的FROM指令"
    exit 1
fi

echo "📦 正在构建本地版镜像（完全无需网络）..."

# 使用本地版Dockerfile构建
if docker build -f Dockerfile.local -t "$IMAGE_NAME" .; then
    echo "✅ 本地版镜像构建成功!"
    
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
    echo "🎉 恭喜！Docker构建成功完成！"
    echo "💡 镜像特点:"
    echo "   - 完全本地构建，无需任何网络连接"
    echo "   - 使用现有nginx镜像，快速高效"
    echo "   - 包含完整的出差管理系统"
    
else
    echo "❌ 镜像构建失败"
    echo ""
    echo "🔧 故障排除:"
    echo "   1. 检查Dockerfile.local中的FROM指令"
    echo "   2. 或者直接访问现有服务器: http://localhost:8000"
    exit 1
fi