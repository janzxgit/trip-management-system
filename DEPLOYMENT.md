# 🐳 出差管理系统 Docker 部署指南

## 📦 已创建的Docker配置

我已经为您创建了以下Docker配置文件：

1. **`Dockerfile`** - Docker镜像构建配置文件
2. **`.dockerignore`** - 排除不需要打包的文件
3. **`docker-compose.yml`** - Docker Compose一键部署配置
4. **`build-docker.sh`** - 自动化构建脚本

## 🚀 快速开始

### 前提条件
- 安装 [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- 确保Docker守护进程正在运行

### 方法一：使用自动化构建脚本（推荐）

```bash
# 给脚本添加执行权限（已执行）
chmod +x build-docker.sh

# 构建Docker镜像
./build-docker.sh

# 或者指定版本标签
./build-docker.sh v2.0.0
```

### 方法二：手动构建

```bash
# 构建镜像
docker build -t trip-management-system:latest .

# 查看构建的镜像
docker images

# 运行容器
docker run -d -p 8080:80 --name trip-app trip-management-system:latest

# 查看运行状态
docker ps

# 查看日志
docker logs trip-app
```

### 方法三：使用Docker Compose

```bash
# 启动服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 停止服务
docker-compose down

# 查看日志
docker-compose logs
```

## 🌐 访问应用

构建并启动容器后，通过以下地址访问：
- **主页面**: http://localhost:8080
- **记录管理**: http://localhost:8080/records.html
- **清算申请**: http://localhost:8080/settlement.html
- **清算记录**: http://localhost:8080/settlement_records.html

## 📊 镜像信息

### 镜像特点
- **轻量化**: 基于Nginx Alpine，镜像体积小
- **高性能**: 使用Nginx提供静态文件服务
- **健康检查**: 内置健康检查机制
- **易于扩展**: 支持自定义配置

### 端口映射
- 容器内部: 80端口 (HTTP)
- 主机端口: 8080端口 (可自定义)

## 🔧 常用命令

### 容器管理
```bash
# 启动容器
docker start trip-app

# 停止容器
docker stop trip-app

# 重启容器
docker restart trip-app

# 删除容器
docker rm trip-app

# 进入容器
docker exec -it trip-app sh
```

### 镜像管理
```bash
# 列出镜像
docker images

# 删除镜像
docker rmi trip-management-system:latest

# 推送镜像到仓库
docker tag trip-management-system:latest your-registry/trip-management-system:latest
docker push your-registry/trip-management-system:latest
```

## 🛠️ 自定义配置

### 修改端口
编辑 `docker-compose.yml` 文件：
```yaml
ports:
  - "3000:80"  # 将8080改为3000
```

### 数据持久化
当前版本使用浏览器localStorage，数据保存在客户端。如果需要服务器端存储，可以：

1. 挂载数据卷：
```yaml
volumes:
  - ./data:/usr/share/nginx/html/data
```

2. 添加数据库服务（在docker-compose.yml中取消注释相关配置）

## 📝 开发说明

### 更新应用
1. 修改前端代码
2. 重新构建镜像：`docker build -t trip-management-system:latest .`
3. 重启容器：`docker restart trip-app`

### 多环境部署

#### 开发环境
```bash
docker build -t trip-management-system:dev .
```

#### 生产环境
```bash
docker build -t trip-management-system:prod . --build-arg NODE_ENV=production
```

## 🐛 故障排除

### Docker守护进程未运行
```bash
# 启动Docker Desktop应用程序
open -a Docker

# 或者使用命令行启动
sudo systemctl start docker
```

### 端口冲突
如果8080端口被占用，可以：
1. 修改docker-compose.yml中的端口映射
2. 停止占用端口的服务
3. 使用其他端口

### 权限问题
```bash
# 如果遇到权限错误，可以尝试
sudo docker build -t trip-management-system:latest .
```

## 📈 监控和日志

### 查看实时日志
```bash
docker logs -f trip-app
```

### 资源使用情况
```bash
docker stats trip-app
```

### 健康状态
```bash
docker inspect --format='{{.State.Health.Status}}' trip-app
```

## 🔐 安全建议

1. **生产环境**使用HTTPS
2. 配置适当的防火墙规则
3. 定期更新基础镜像
4. 使用非root用户运行容器（当前已使用Nginx默认配置）

## 📋 版本历史

- **v2.0.0**: 初始Docker化版本，包含完整的出差管理系统功能

---

💡 **提示**: 首次使用Docker时，请确保已安装并启动Docker Desktop应用程序。