# JWT 过期时间修改实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将系统 JWT Token 默认过期时间配置从 1 天修改为 30 天（1 个月）。

**Architecture:** 直接修改 Spring Boot 项目的 `application.yml` 配置文件中的 `expiration-seconds` 字段默认值。

**Tech Stack:** Spring Boot, YAML

---

### Task 1: 修改后端配置文件

**Files:**
- Modify: `backend/src/main/resources/application.yml`

- [ ] **Step 1: 修改 application.yml 的默认过期秒数**

在 `backend/src/main/resources/application.yml` 中修改 `security.jwt.expiration-seconds` 属性（约第 35 行）：
```yaml
# 目标内容：
    expiration-seconds: ${JWT_EXPIRATION_SECONDS:86400}

# 替换为：
    expiration-seconds: ${JWT_EXPIRATION_SECONDS:2592000}
```

- [ ] **Step 2: 运行后端单元测试进行回归校验**

在 `backend` 目录下运行 maven 编译与测试指令，确保整体单元测试不受影响：
```bash
mvn test
```
预期：测试通过，BUILD SUCCESS。

- [ ] **Step 3: 提交更改**
```bash
git add backend/src/main/resources/application.yml
git commit -m "config: extend JWT default expiration time to 30 days (1 month)"
```
