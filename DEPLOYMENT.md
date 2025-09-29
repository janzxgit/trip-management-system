# 🐳 出差管理系统 Docker 部署指南

## 📦 项目内的 Docker 配置与脚本

项目已经包含以下与部署相关的文件：

1. **`Dockerfile`** — 标准镜像构建配置（Nginx Alpine，根目录 `/usr/share/nginx/html`）
2. **`Dockerfile.offline`** — 离线构建配置（Alpine+Nginx，根目录 `/var/www/html`，使用 `nginx.conf`）
3. **`docker-compose.yml`** — Docker Compose 一键启动配置
4. **`build-docker.sh`** — 标准构建脚本，支持镜像源参数 `aliyun`、`ustc`、`small`
5. **`build-docker-offline.sh`** — 离线构建脚本（需本地已有 `alpine:3.18`）
6. **`build-docker-vpn.sh`** — 在 VPN/直连环境优化构建的脚本
7. **`setup-docker-mirror.sh`** — macOS Docker Desktop 镜像加速器配置脚本
8. **`nginx.conf`** — 离线构建使用的 Nginx 配置文件
9. **`docker-daemon.json`** — Docker 镜像加速配置（复制到 `~/.docker/daemon.json` 后重启 Docker Desktop 生效）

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

## 🧰 构建脚本使用说明

### 标准构建（支持镜像源选择）
```bash
# 默认：使用官方 Nginx Alpine
./build-docker.sh

# 指定版本标签
./build-docker.sh v2.0.0

# 指定镜像源（参数为位置参数，不是 --mirror 形式）
./build-docker.sh latest aliyun   # 使用阿里云镜像源
./build-docker.sh latest ustc     # 使用 USTC 镜像源
./build-docker.sh latest small    # 使用更小的基础镜像（nginx:1.25-alpine）
```

### 离线构建（无需网络）
```bash
# 需提前确保本机已存在基础镜像 alpine:3.18
docker pull alpine:3.18  # 如无法联网，请通过离线镜像导入

./build-docker-offline.sh
```

离线镜像使用 `Dockerfile.offline`，Nginx 根目录为 `/var/www/html`，并使用仓库提供的 `nginx.conf`。

### VPN/直连环境优化构建
```bash
# 在可直连环境（如启用 VPN）
./build-docker-vpn.sh latest direct

# 也可指定国内镜像源
./build-docker-vpn.sh latest aliyun
```

### 配置国内镜像加速（macOS Docker Desktop）
```bash
./setup-docker-mirror.sh
# 执行后会备份原配置，并将 docker-daemon.json 复制到 ~/.docker/daemon.json
# 需要重启 Docker Desktop 使其生效
```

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
# 当前为纯前端静态站点，不区分后端运行环境；如需自定义变量，可通过构建时传入 ARG 并在镜像中使用
docker build -t trip-management-system:prod .
```

## 🐛 故障排除

### Docker守护进程未运行
```bash
# macOS：启动 Docker Desktop 应用程序
open -a Docker

# Linux（仅供参考，请按发行版实际方式启动）
# sudo systemctl start docker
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

💡 **提示**: 首次使用 Docker 时，请确保已安装并启动 Docker Desktop 应用程序；如遇到拉取镜像缓慢，可先运行镜像加速配置脚本并重启 Docker Desktop。