<template>
  <MainLayout>
    <template #editor="{ snippet, fetchSnippets, fullscreen, toggleFullscreen, recycleMode, backToList }">
      <DoubleEditor
        :snippet="snippet"
        :fullscreen="fullscreen"
        :recycle-mode="recycleMode"
        @toggle-fullscreen="toggleFullscreen"
        @updated="fetchSnippets"
        @back-to-list="backToList"
      />
    </template>
  </MainLayout>
</template>

<script setup lang="ts">
import MainLayout from '../layout/MainLayout.vue'
import DoubleEditor from '../components/DoubleEditor.vue'
</script>
