# 移动端下拉刷新与边缘滑动返回优化设计规格说明书

## 1. 背景与目标
在移动端适配方案（方案一：层级化视图滑动切换）通过并实现后，为了进一步提升移动端用户的操作体验，应用户要求，需要对系统在手机端下的操作体验进行以下两点手势优化：
1. **下拉刷新**：在片段列表视图下，支持下拉手势刷新当前碎片列表的数据。
2. **手势滑动返回**：支持在手机屏幕上“从左边缘向右滑动”以返回上一级视图（即：片段编辑 -> 片段列表 -> 科目树）。

## 2. 详细设计

### 2.1 下拉刷新 (Pull to Refresh) 交互设计
我们将在 [MainLayout.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/layout/MainLayout.vue) 的中间片段列表容器 `.content-stream` 中实现手势下拉刷新：

#### 2.1.1 页面模版注入
在 `.content-stream` 容器的最顶部（列表上方）增加一个下拉刷新状态栏：
```html
<div 
  v-if="isMobile" 
  class="pull-to-refresh"
  :style="{ height: `${pullHeight}px`, opacity: pullHeight > 0 ? 1 : 0 }"
>
  <el-icon v-if="pullStatus === 'pulling'" class="ptr-icon" :style="{ transform: `rotate(${pullHeight * 3}deg)` }"><Refresh /></el-icon>
  <el-icon v-else-if="pullStatus === 'refreshing'" class="ptr-icon is-loading"><Loading /></el-icon>
  <span class="ptr-text">{{ pullStatusText }}</span>
</div>
```

#### 2.1.2 手势逻辑与状态机
在脚本中定义以下状态：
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

let touchStartY = 0
let touchStartX = 0
let isPulling = false
```

- **TouchStart 事件**：
  如果滚动容器的 `scrollTop === 0`，记录起始位置 `touchStartY = e.touches[0].clientY`。
- **TouchMove 事件**：
  计算差值 `diffY = currentY - touchStartY`。如果 `diffY > 0` 且处于容器最顶部，则阻止浏览器默认下拉回弹滚动，进入 `pulling` 状态，动态计算 `pullHeight = Math.min(diffY * 0.45, 80)` (0.45 为阻尼系数)。
- **TouchEnd 事件**：
  如果 `pullHeight > 55`，将 `pullStatus` 设为 `'refreshing'`，`pullHeight` 保持为 `45`，触发数据刷新方法 `refreshCurrentView()`，在请求完成后，重置 `pullStatus = 'idle'`，`pullHeight = 0` (动画回缩)；若未到阈值，直接重置。

### 2.2 边缘滑动返回 (Swipe Right to Go Back) 交互设计
为了防止在正常阅读、左右编辑 Tab 页时的误触，我们在 [MainLayout.vue](file:///E:/myGitRepositorysx/flashBrain/frontend/src/layout/MainLayout.vue) 的主布局容器上挂载边缘右滑监听事件：

#### 2.2.1 触发判定规则
在全局 `touchstart` 和 `touchend` 中进行边缘划动识别：
1. **滑动起点 (StartX)**：必须小于 `50px`（即滑动必须从屏幕左侧边缘开始，这是 iOS/Android 系统边缘手势的防误触核心设计）。
2. **滑动位移 (DeltaX)**：横向向右移动距离 `endX - startX` 必须大于 `90px`。
3. **纵向位移 (DeltaY)**：为了保证不是在进行上下滚动或斜滑，纵向偏移 `Math.abs(endY - startY)` 必须小于 `50px`。

#### 2.2.2 触发后的视图回退
```typescript
const handleTouchStart = (e: TouchEvent) => {
  if (!isMobile.value) return
  touchStartX = e.touches[0].clientX
  touchStartY = e.touches[0].clientY
}

const handleTouchEnd = (e: TouchEvent) => {
  if (!isMobile.value) return
  const deltaX = e.changedTouches[0].clientX - touchStartX
  const deltaY = e.changedTouches[0].clientY - touchStartY

  // 判定是否符合从左边缘向右滑动的条件
  if (touchStartX < 50 && deltaX > 90 && Math.abs(deltaY) < 50) {
    if (mobileView.value === 'editor') {
      mobileView.value = 'list'
    } else if (mobileView.value === 'list') {
      mobileView.value = 'subjects'
    }
  }
}
```

## 3. 验证与测试标准
1. **下拉刷新回归测试**：
   在片段列表页下拉，确认顶部拉出绿色/蓝色刷新状态文本与 Loading 图标，释放后列表重新加载。
2. **右滑返回防误触测试**：
   在编辑器 Markdown 的“编辑”和“预览”两个 Tab 切换、或者是文本编辑中，正常左右划动不应该误触发“返回列表”；只有从屏幕左侧最边缘（前 50px 宽度内）向右划动时，才会退回到列表。
