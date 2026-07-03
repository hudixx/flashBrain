# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 交流规范 (Communication)
- 思考过程以及所有的文档和交流都使用中文。

## 项目结构 (Project Structure)
- `backend/`: Java 11 + Spring Boot 2.7.18 + MyBatis-Plus + Elasticsearch 后端。
- `frontend/`: Vue 3 + Vite + TypeScript + Pinia 前端。
- `ocr-server/`: Python FastAPI + PaddleOCR OCR服务。
- `docs/`: 存放设计文档与开发历史。

## 构建与运行命令 (Build & Run Commands)

### 后端 (Java)
- 编译/安装：`mvn clean install`
- 运行应用：`mvn -pl backend spring-boot:run`
- 运行测试：`mvn -pl backend test`
- 运行单个测试：`mvn -pl backend -Dtest=TestClassName test`

### 前端 (Vue)
- 安装依赖：`npm install` (在 `frontend` 目录下运行)
- 启动开发服务：`npm run dev` (在 `frontend` 目录下运行)
- 构建生产版本：`npm run build` (在 `frontend` 目录下运行)

### OCR服务 (Python)
- 安装依赖：`pip install -r requirements.txt` (在 `ocr-server` 目录下运行)
- 启动服务：`python main.py` (在 `ocr-server` 目录下运行)

## 端口与配置 (Ports & Config)
- **后端端口**: `8011`
- **OCR服务端口**: `8093`
- **前端代理**: 前端开发代理 (`frontend/vite.config.ts`) 将 `/api` 和 `/uploads` 请求转发至后端 `http://localhost:8011`
- **Elasticsearch**: 开发环境配置了远程 ES 实例 (`https://218.244.156.77:9200`) 并在 `backend/src/main/resources/application-dev.yml` 中指定。

## 编码规范 (Code Style)
- 暂无全局 lint/prettier，以现有代码风格为主。
- 修改 Java 时遵循官方规范，MyBatis-Plus 对应实体和 Mapper 应保持一致。

## Git 工作流规范 (Git Workflow)
- **Git 操作限制**：对于任何代码改动，AI 助手**仅允许执行 `git add`** 来暂存文件。
- **禁止自动提交**：在任何情况下都**绝对禁止执行 `git commit`**。所有的代码提交（Commit）动作必须保留给用户手动执行。
