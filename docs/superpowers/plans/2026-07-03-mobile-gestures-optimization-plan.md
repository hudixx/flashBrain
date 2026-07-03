# 移动端手势优化（下拉刷新与滑动返回）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在移动端下为片段列表容器添加手势下拉刷新，并为主布局添加从左边缘向右滑动返回上一级的功能。

**Architecture:** 通过原生触摸手势事件（`touchstart`、`touchmove`、`touchend`）在滚动容器顶部拉出刷新区，阻尼动作触发数据更新；在主容器 `el-container` 上拦截左边缘划动手势触发 `mobileView` 退回。

**Tech Stack:** Vue 3, Element Plus Icons, Vanilla CSS

---

### Task 1: MainLayout.vue 挂载边缘右滑返回手势

**Files:**
- Modify: [MainLayout.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/layout/MainLayout.vue)

- [ ] **Step 1: 在 MainLayout.vue 的最外层 el-container 挂载 touch 事件**

修改最外层的 `<el-container>` 标签（约第 2 行）：
```html
<!-- 目标内容： -->
  <el-container :class="['main-layout', { 'editor-fullscreen': isEditorFullscreen }]">

<!-- 替换为： -->
  <el-container
    :class="['main-layout', { 'editor-fullscreen': isEditorFullscreen }]"
    @touchstart="handleTouchStart"
    @touchend="handleTouchEnd"
  >
```

- [ ] **Step 2: 在脚本中定义滑动判定变量与事件回调**

在 `<script setup>` 内定义 `touchStartX`、`touchStartY` 及相应的滑动事件逻辑。
在 `handleMobileCheck` 函数的下方（约第 330 行）插入：
```typescript
let touchStartX = 0
let touchStartY = 0

const handleTouchStart = (e: TouchEvent) => {
  if (!isMobile.value) return
  touchStartX = e.touches[0].clientX
  touchStartY = e.touches[0].clientY
}

const handleTouchEnd = (e: TouchEvent) => {
  if (!isMobile.value) return
  const deltaX = e.changedTouches[0].clientX - touchStartX
  const deltaY = e.changedTouches[0].clientY - touchStartY

  // 判定条件：起点处于屏幕左侧边缘前 50px，向右位移大于 90px，且纵向偏移小于 50px
  if (touchStartX < 50 && deltaX > 90 && Math.abs(deltaY) < 50) {
    if (mobileView.value === 'editor') {
      mobileView.value = 'list'
    } else if (mobileView.value === 'list') {
      mobileView.value = 'subjects'
    }
  }
}
```

- [ ] **Step 3: 运行与编译校验**
保存文件并确保前端服务编译没有报错。

- [ ] **Step 4: 提交 Task 1 更改**
```bash
git add frontend/src/layout/MainLayout.vue
git commit -m "feat: implement swipe right from left edge to go back on MainLayout"
```

---

### Task 2: MainLayout.vue 实现下拉刷新手势与样式

**Files:**
- Modify: [MainLayout.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/layout/MainLayout.vue)

- [ ] **Step 1: 在 Element 导入列表中加入 Loading 和 Refresh 图标**

在脚本头部的图标导入列表中加入 `Loading` 和 `Refresh`（约第 288 行）：
```typescript
// 寻找：
import { SwitchButton, Monitor, Folder, Search, Plus, Expand, FullScreen, Edit, Delete, Back } from '@element-plus/icons-vue'

// 替换为：
import { SwitchButton, Monitor, Folder, Search, Plus, Expand, FullScreen, Edit, Delete, Back, Loading, Refresh } from '@element-plus/icons-vue'
```

- [ ] **Step 2: 在脚本中声明下拉刷新相关状态和触摸处理函数**

在 `handleTouchEnd` 的下方插入下拉刷新逻辑：
```typescript
type PullStatusType = 'idle' | 'pulling' | 'refreshing'
const pullStatus = ref<PullStatusType>('idle')
const pullHeight = ref(0)

const pullStatusText = computed(() => {
  if (pullStatus.value === 'pulling') {
    return pullHeight.value > 55 ? '释放以刷新' : '下拉可以刷新'
  }
  if (pullStatus.value === 'refreshing') {
    return '正在刷新...'
  }
  return ''
})

let ptrStartY = 0
let isPtrActive = false

const handlePtrStart = (e: TouchEvent) => {
  if (!isMobile.value || viewMode.value !== 'normal') return
  const el = e.currentTarget as HTMLElement
  if (el.scrollTop === 0) {
    ptrStartY = e.touches[0].clientY
    isPtrActive = true
  }
}

const handlePtrMove = (e: TouchEvent) => {
  if (!isMobile.value || !isPtrActive || pullStatus.value === 'refreshing') return
  const currentY = e.touches[0].clientY
  const diffY = currentY - ptrStartY

  if (diffY > 0) {
    // 阻止拉出橡皮筋默认回弹，接管下拉手势
    if (e.cancelable) {
      e.preventDefault()
    }
    pullStatus.value = 'pulling'
    pullHeight.value = Math.min(diffY * 0.45, 80)
  } else {
    isPtrActive = false
  }
}

const handlePtrEnd = async () => {
  if (!isMobile.value || !isPtrActive) return
  isPtrActive = false

  if (pullStatus.value === 'pulling') {
    if (pullHeight.value > 55) {
      pullStatus.value = 'refreshing'
      pullHeight.value = 45
      try {
        await refreshCurrentView()
      } catch (err) {
        console.error('刷新数据失败', err)
      } finally {
        pullStatus.value = 'idle'
        pullHeight.value = 0
      }
    } else {
      pullStatus.value = 'idle'
      pullHeight.value = 0
    }
  }
}
```

- [ ] **Step 3: 在模版列表顶部注入下拉刷新提示区域并挂载事件**

在 `el-main.content-stream` 上挂载触摸事件，并在第一行注入 `pull-to-refresh` 模板：
修改 `el-main` 标签（约第 122 行）：
```html
<!-- 目标内容： -->
    <el-main
      v-if="!isEditorFullscreen"
      :class="['content-stream', { 'mobile-hidden': isMobile && mobileView !== 'list' }]"
      :style="{ width: isMobile ? '100%' : `${snippetPanelWidth}px` }"
    >
      <div class="header-actions">

<!-- 替换为： -->
    <el-main
      v-if="!isEditorFullscreen"
      :class="['content-stream', { 'mobile-hidden': isMobile && mobileView !== 'list' }]"
      :style="{ width: isMobile ? '100%' : `${snippetPanelWidth}px` }"
      @touchstart="handlePtrStart"
      @touchmove="handlePtrMove"
      @touchend="handlePtrEnd"
    >
      <div 
        v-if="isMobile" 
        class="pull-to-refresh"
        :style="{ height: `${pullHeight}px`, opacity: pullHeight > 0 ? 1 : 0 }"
      >
        <el-icon v-if="pullStatus === 'pulling'" class="ptr-icon" :style="{ transform: `rotate(${pullHeight * 5}deg)` }"><Refresh /></el-icon>
        <el-icon v-else-if="pullStatus === 'refreshing'" class="ptr-icon is-loading"><Loading /></el-icon>
        <span class="ptr-text">{{ pullStatusText }}</span>
      </div>
      <div class="header-actions">
```

- [ ] **Step 4: 追加下拉刷新的 CSS 样式**

在 `MainLayout.vue` 样式的最尾部媒体查询内部追加 `.pull-to-refresh` 样式（约第 1210 行）：
```css
/* 寻找 media 块： */
@media (max-width: 768px) {
  /* ... */
  .mobile-hidden {
    display: none !important;
  }
}

/* 替换为： */
@media (max-width: 768px) {
  /* ... */
  .mobile-hidden {
    display: none !important;
  }
  .pull-to-refresh {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    overflow: hidden;
    background: #f5f7fa;
    transition: height 0.15s ease-out, opacity 0.15s ease-out;
    border-radius: 8px;
    margin-bottom: 8px;
  }
  .ptr-icon {
    font-size: 16px;
    color: #409eff;
    transition: transform 0.1s linear;
  }
  .ptr-text {
    font-size: 13px;
    color: #909399;
  }
}
```

- [ ] **Step 5: 运行并验证**
在浏览器模拟手机下打开片段列表，顶着顶部向下拉。
预期：
1. 顶部拉出状态条，显示“下拉可以刷新”或“释放以刷新”。
2. 释放后显示“正在刷新...”且触发 `refreshCurrentView()` 刷新数据，加载完成后状态条缩回。
3. 从左边缘右滑，可以退回科目菜单。

- [ ] **Step 6: 提交 Task 2 更改**
```bash
git add frontend/src/layout/MainLayout.vue
git commit -m "feat: implement mobile pull to refresh on MainLayout"
```
