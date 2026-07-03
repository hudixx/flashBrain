# 移动端响应式适配实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在不影响原有 PC 端页面功能的前提下，实现系统前端的完整移动端响应式适配。

**Architecture:** 通过 CSS 媒体查询在小屏幕时调整 Flex/Aside/Card 宽度；在 `MainLayout.vue` 中通过 Vue 响应式状态 `mobileView` 动态管理在移动端单视口下呈现的三层层级，并新增交互返回链路；在 `DoubleEditor.vue` 中通过组件事件与视窗感知控制返回。

**Tech Stack:** Vue 3, Element Plus, TypeScript, Vanilla CSS

---

### Task 1: 登录注册页面的移动端宽度适配

**Files:**
- Modify: [LoginView.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/views/LoginView.vue)
- Modify: [RegisterView.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/views/RegisterView.vue)

- [ ] **Step 1: 修改 LoginView.vue 中的卡片宽度样式**

在 [LoginView.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/views/LoginView.vue) 中修改 CSS，将固定的卡片宽度改为响应式。
修改原 `.auth-card` 样式（第 78 行-81 行）：
```css
/* 目标内容： */
.auth-card {
  width: 420px;
  border-radius: 14px;
}

/* 替换为： */
.auth-card {
  width: 90%;
  max-width: 420px;
  border-radius: 14px;
}
```

- [ ] **Step 2: 修改 RegisterView.vue 中的卡片宽度样式**

在 [RegisterView.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/views/RegisterView.vue) 中修改 CSS，将固定的卡片宽度改为响应式。
修改原 `.auth-card` 样式（第 114 行-117 行）：
```css
/* 目标内容： */
.auth-card {
  width: 440px;
  border-radius: 14px;
}

/* 替换为： */
.auth-card {
  width: 90%;
  max-width: 440px;
  border-radius: 14px;
}
```

- [ ] **Step 3: 运行并验证样式更改**
运行本地前端服务（若未启动，可在 frontend 目录下运行 `npm run dev`）。在浏览器开发者工具中，切换为手机模式（如宽度 375px），观察登录卡片和注册卡片是否已经适配屏幕，左右两边不再有溢出。
预期：卡片在手机端居中且左右各保留 5% 的边距，大屏下依然为原有的固定大小。

- [ ] **Step 4: 提交 Task 1 更改**
```bash
git add frontend/src/views/LoginView.vue frontend/src/views/RegisterView.vue
git commit -m "style: adapt login and register card width for mobile view"
```

---

### Task 2: MainLayout.vue 移动端视图状态控制设计与挂载

**Files:**
- Modify: [MainLayout.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/layout/MainLayout.vue)

- [ ] **Step 1: 在 MainLayout.vue 脚本区域定义视图状态与检测逻辑**

在 [MainLayout.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/layout/MainLayout.vue) 的 `<script setup>` 内注入 `isMobile` 和 `mobileView` 变量及 Resize 监听器。
在第 322 行后添加如下代码：
```typescript
type MobileViewType = 'subjects' | 'list' | 'editor'
const mobileView = ref<MobileViewType>('subjects')
const isMobile = ref(false)

const handleMobileCheck = () => {
  isMobile.value = window.innerWidth < 768
}
```

并在 `onMounted` 钩子里初始化检测并添加 `resize` 监听：
```typescript
// 寻找 onMounted 中的原有逻辑并在其内部首行加入：
handleMobileCheck()
window.addEventListener('resize', handleMobileCheck)
```
在 `onBeforeUnmount` 移除监听：
```typescript
// 寻找 onBeforeUnmount 原有逻辑并加入：
window.removeEventListener('resize', handleMobileCheck)
```

- [ ] **Step 2: 关联菜单选择 handleMenuSelect 和新建 addSnippet 事件以实现视图自动跳转**

修改 `handleMenuSelect` （约第 556 行）：
```typescript
const handleMenuSelect = (index: string) => {
  if (index === 'recycle') {
    openRecycleBin()
    if (isMobile.value) {
      mobileView.value = 'list'
    }
    return
  }
  if (index.startsWith('recycle-')) {
    const id = index.replace('recycle-', '')
    const subject = recycleSubjects.value.find(item => item.id === id)
    if (subject) {
      openRecycleSubject(subject)
      if (isMobile.value) {
        mobileView.value = 'list'
      }
    }
    return
  }
  const id = index.replace('1-', '')
  if (id) {
    viewMode.value = 'normal'
    activeSubjectId.value = id
    activeRecycleSubject.value = null
    currentSnippet.value = null
    recycleSnippetList.value = []
    searchKeyword.value = ''
    clearSnippetSelection()
    fetchSnippets()
    if (isMobile.value) {
      mobileView.value = 'list'
    }
  }
}
```

修改 `selectSnippet` 事件以实现点击片段时移动端自动进入编辑器视图：
```typescript
const selectSnippet = async (snippet: any) => {
  try {
    const res = await apiClient.get(`/snippets/${snippet.id}`)
    currentSnippet.value = res.data
    if (isMobile.value) {
      mobileView.value = 'editor'
    }
  } catch (err) {
    console.error('获取片段详情失败', err)
    ElMessage.warning('获取最新详情失败，使用本地缓存')
    currentSnippet.value = snippet
    if (isMobile.value) {
      mobileView.value = 'editor'
    }
  }
}
```

修改 `addSnippet` 中创建成功后的逻辑（在 `currentSnippet.value = res.data` 下方注入）：
```typescript
if (isMobile.value) {
  mobileView.value = 'editor'
}
```

- [ ] **Step 3: 运行与验证**
保存文件，检查编译是否有错。
预期：控制台无编译警告或错误。

- [ ] **Step 4: 提交 Task 2 更改**
```bash
git add frontend/src/layout/MainLayout.vue
git commit -m "feat: add isMobile detection and mobileView routing state to MainLayout"
```

---

### Task 3: MainLayout.vue 视图容器隐藏显示与返回按钮适配

**Files:**
- Modify: [MainLayout.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/layout/MainLayout.vue)

- [ ] **Step 1: 在模版上为 Aside / Main 挂载条件类**

在 [MainLayout.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/layout/MainLayout.vue) 的模板中：
- 修改左侧 `el-aside`，加入 `mobile-hidden` 样式（第 4 行）：
  ```html
  <el-aside
    v-if="!isEditorFullscreen"
    :width="`${currentAsideWidth}px`"
    :class="['aside', { collapsed: isSubjectCollapsed, 'mobile-hidden': isMobile && mobileView !== 'subjects' }]"
  >
  ```
- 修改中间 `el-main`，加入 `mobile-hidden` 样式（第 125 行）：
  ```html
  <el-main
    v-if="!isEditorFullscreen"
    :class="['content-stream', { 'mobile-hidden': isMobile && mobileView !== 'list' }]"
    :style="{ width: isMobile ? '100%' : `${snippetPanelWidth}px` }"
  >
  ```
- 修改中间面板头部，增加“返回科目”按钮（第 130 行）：
  在 `<div class="header-actions">` 的内部第一行插入：
  ```html
  <div v-if="isMobile" style="margin-bottom: 8px;">
    <el-button type="primary" link @click="mobileView = 'subjects'">
      <el-icon style="margin-right: 4px;"><Back /></el-icon> 返回分类
    </el-button>
  </div>
  ```
- 引入 `Back` 图标。在脚本顶部的 `import { ... } from '@element-plus/icons-vue'` 中，加入 `Back` 图标的引入。
- 修改拖分隔条 `.resize-handle`（第 258 行）：
  ```html
  <div
    v-if="!isEditorFullscreen && !isMobile"
    class="resize-handle"
    role="separator"
    aria-orientation="vertical"
    title="拖动调整详情区宽度"
    @mousedown="startResize"
  ></div>
  ```
- 修改右侧 `el-aside.editor-aside`（第 268 行）：
  ```html
  <el-aside :class="['editor-aside', { 'mobile-hidden': isMobile && mobileView !== 'editor' }]">
  ```

- [ ] **Step 2: 对 MainLayout.vue 追加响应式样式**

在 [MainLayout.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/layout/MainLayout.vue) 的 `<style scoped>` 尾部添加以下媒体查询 CSS 代码：
```css
@media (max-width: 768px) {
  .aside {
    width: 100vw !important;
    max-width: 100vw !important;
    height: 100vh;
  }
  .content-stream {
    width: 100vw !important;
    max-width: 100vw !important;
    height: 100vh;
    padding: 16px 12px;
  }
  .editor-aside {
    width: 100vw !important;
    max-width: 100vw !important;
    min-width: 0 !important;
    height: 100vh;
    padding: 16px 12px;
    border-left: none;
  }
  .mobile-hidden {
    display: none !important;
  }
}
```

- [ ] **Step 3: 处理编辑器 DoubleEditor 回传的返回事件**

在 `MainLayout.vue` 的 `<template>` 编辑器插槽调用中（约第 268 行）：
```html
<slot
  name="editor"
  :snippet="currentSnippet"
  :fetch-snippets="refreshCurrentView"
  :fullscreen="isEditorFullscreen"
  :toggle-fullscreen="toggleEditorFullscreen"
  :recycle-mode="viewMode === 'recycleSnippets'"
  @back-to-list="mobileView = 'list'"
></slot>
```

- [ ] **Step 4: 运行与验证**
在浏览器模拟器下打开前端。
预期：
1. 默认展示科目菜单，且宽度为 100%.
2. 点击某个科目后，科目菜单隐藏，片段列表铺满屏幕显示。
3. 列表头部左侧出现蓝色“返回分类”按钮，点击后能退回到科目列表。

- [ ] **Step 5: 提交 Task 3 更改**
```bash
git add frontend/src/layout/MainLayout.vue
git commit -m "feat: implement responsive view display switching and back-to-subject nav on MainLayout"
```

---

### Task 4: DoubleEditor.vue 移动端返回事件挂载与 Dialog 动态宽度

**Files:**
- Modify: [DoubleEditor.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/components/DoubleEditor.vue)

- [ ] **Step 1: 在 DoubleEditor.vue 脚本区域检测移动端与声明返回 emit**

在 [DoubleEditor.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/components/DoubleEditor.vue) 的 `<script setup>` 中：
- 修改 emits 声明（第 134 行），添加 `back-to-list`：
  ```typescript
  const emit = defineEmits(['updated', 'toggle-fullscreen', 'back-to-list'])
  ```
- 导入 `@element-plus/icons-vue` 的 `Back` 图标：
  在第 123 行修改为：
  ```typescript
  import { PriceTag, CircleCheck, Delete, Back } from '@element-plus/icons-vue'
  ```
- 增加 `isMobile` 的响应式计算变量：
  在第 146 行后加入：
  ```typescript
  const isMobile = ref(false)
  const checkMobile = () => {
    isMobile.value = window.innerWidth < 768
  }
  import { onMounted, onBeforeUnmount } from 'vue'
  onMounted(() => {
    checkMobile()
    window.addEventListener('resize', checkMobile)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('resize', checkMobile)
  })
  ```

- [ ] **Step 2: 在编辑器头部添加“返回列表”按钮**

在 [DoubleEditor.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/components/DoubleEditor.vue) 模板的 `primary-actions` 左侧加入返回按钮：
在第 4 行 `<div class="primary-actions">` 的内部首行插入：
```html
<el-button v-if="isMobile" type="primary" link @click="emit('back-to-list')" style="margin-right: 8px;">
  <el-icon><Back /></el-icon> 列表
</el-button>
```

- [ ] **Step 3: 将附件弹窗的 width 调整为响应式**

修改上传文件 `el-dialog` 的 `width` 参数（第 95 行）：
```html
<!-- 目标内容： -->
<el-dialog v-model="fileDialogVisible" title="上传文件" width="760px">

<!-- 替换为： -->
<el-dialog v-model="fileDialogVisible" title="上传文件" :width="isMobile ? '92%' : '760px'">
```

- [ ] **Step 4: 添加移动端编辑区高度适配样式**

在 [DoubleEditor.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/components/DoubleEditor.vue) 的 `<style scoped>` 尾部添加媒体查询：
```css
@media (max-width: 768px) {
  .editor-header {
    flex-wrap: wrap;
    gap: 8px;
  }
  .header-tools {
    gap: 10px;
  }
  :deep(.note-input .el-textarea__inner) {
    min-height: 240px; /* 让手机端输入框更合适 */
  }
}
```

- [ ] **Step 5: 整体链路端到端功能测试**
打开模拟器，完成如下流程测试：
1. 点击某分类 -> 滑入列表。
2. 点击某片段 -> 滑入编辑器。
3. 点击编辑器内“上传文件” -> “查看文件” -> 弹窗在屏幕正中，两侧不溢出，完美展现文件列表。
4. 点击编辑器“列表”返回按钮 -> 退回列表。
5. 点击列表“返回分类” -> 退回科目列表。
6. 全流程功能（增删改、OCR展开等）表现正常。

- [ ] **Step 6: 提交 Task 4 更改**
```bash
git add frontend/src/components/DoubleEditor.vue
git commit -m "feat: implement back-to-list emit on DoubleEditor and adapt upload dialog for mobile"
```
