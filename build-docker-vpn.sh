#!/bin/bash

# 出差管理系统Docker构建脚本（翻墙优化版）
TAG="${1:-latest}"
MIRROR="${2:-direct}"
IMAGE_NAME="trip-management-system:$TAG"

echo "🚀 开始构建出差管理系统Docker镜像（翻墙优化）"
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

# 处理镜像源参数
BUILD_ARGS=""
if [ "$MIRROR" = "direct" ]; then
    echo "🔧 使用直接连接（翻墙环境）..."
    BUILD_ARGS="--build-arg BASE_IMAGE=nginx:1.25-alpine"
elif [ "$MIRROR" = "aliyun" ]; then
    echo "🔧 使用阿里云镜像源..."
    BUILD_ARGS="--build-arg BASE_IMAGE=registry.cn-hangzhou.aliyuncs.com/library/nginx:1.25-alpine"
elif [ "$MIRROR" = "small" ]; then
    echo "🔧 使用更小的基础镜像..."
    BUILD_ARGS="--build-arg BASE_IMAGE=nginx:1.25-alpine"
fi

echo "📦 正在构建镜像..."

# 构建Docker镜像（增加超时时间）
if timeout 300 docker build $BUILD_ARGS -t "$IMAGE_NAME" .; then
    echo "✅ 镜像构建成功!"
    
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
    echo "💡 提示:"
    echo "   - 使用 ./build-docker-vpn.sh v1.0 来指定标签版本"
    echo "   - 使用 ./build-docker-vpn.sh latest direct 直接连接（翻墙推荐）"
    echo "   - 使用 ./build-docker-vpn.sh latest aliyun 使用阿里云镜像源"
else
    echo "❌ 镜像构建失败"
    echo ""
    echo "🔧 故障排除:"
    echo "   1. 检查VPN连接是否稳定"
    echo "   2. 尝试使用: ./build-docker-vpn.sh latest aliyun"
    echo "   3. 或者直接访问现有服务器: http://localhost:8000"
    exit 1
fi