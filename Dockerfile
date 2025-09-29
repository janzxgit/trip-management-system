# 出差管理系统 Docker镜像
# 基于更稳定的Nginx官方镜像（如果网络有问题，可以使用更小的基础镜像）
ARG BASE_IMAGE=nginx:1.25-alpine
FROM ${BASE_IMAGE}

# 设置维护者信息
LABEL maintainer="出差管理系统开发团队"
LABEL version="2.0.0"
LABEL description="出差申请和清算管理系统"

# 设置工作目录
WORKDIR /usr/share/nginx/html

# 复制所有前端文件到容器中
COPY . .

# 暴露80端口（HTTP）
EXPOSE 80

# 设置健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:80/ || exit 1

# 使用nginx默认的启动命令
CMD ["nginx", "-g", "daemon off;"]