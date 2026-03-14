<template>
  <div class="tree-item">
    <div 
      class="item-row"
      :class="{ 'is-folder': isFolder, 'is-file': !isFolder }"
      @click="handleClick"
    >
      <span class="toggle" v-if="isFolder">
        {{ isExpanded ? '▼' : '▶' }}
      </span>
      <span class="icon">
        {{ isFolder ? '📁' : getFileIcon(item.extension) }}
      </span>
      <span class="name">{{ item.name }}</span>
      <span v-if="item.size" class="size">{{ item.size }}</span>
    </div>

    <div v-if="isExpanded && isFolder" class="children">
      <div v-if="isLoading" class="loading-children">
        <span class="mini-spinner"></span>
        Loading...
      </div>
      <div v-else-if="childItems.length === 0" class="empty">
        Empty folder
      </div>
      <TreeItem
        v-else
        v-for="child in childItems"
        :key="child._id"
        :item="child"
        @file-click="$emit('file-click', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { fetchChildren } from '../services/api'

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['file-click'])

const isExpanded = ref(false)
const childItems = ref([])
const isLoading = ref(false)
const hasLoadedChildren = ref(false)

const isFolder = computed(() => props.item.type === 'folder')

const handleClick = async () => {
  if (!isFolder.value) {
    emit('file-click', props.item)
    return
  }

  isExpanded.value = !isExpanded.value

  if (isExpanded.value && !hasLoadedChildren.value) {
    isLoading.value = true
    try {
      const data = await fetchChildren(props.item._id)
      childItems.value = data
      hasLoadedChildren.value = true
    } catch (error) {
      console.error('Error loading children:', error)
      childItems.value = []
    } finally {
      isLoading.value = false
    }
  }
}

const getFileIcon = (extension) => {
  const iconMap = {
    pdf: '📄',
    docx: '📝',
    xlsx: '📊',
    pptx: '📊',
    jpg: '🖼️',
    png: '🖼️',
    html: '🌐',
    css: '🎨',
    js: '⚡',
    jsx: '⚛️',
    json: '📋',
    vue: '💚',
    py: '🐍',
    csv: '📊',
    txt: '📝',
    md: '📝',
    zip: '🗜️',
    exe: '⚙️',
    msi: '⚙️'
  }
  return iconMap[extension] || '📄'
}
</script>

<style scoped>
.tree-item { user-select: none; }

.item-row {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 8px;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.item-row:hover { background: rgba(255,255,255,0.08); }
.item-row:active { transform: scale(0.98); }

.toggle {
  width: 16px;
  font-size: 10px;
  color: rgba(255,255,255,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
}

.icon { font-size: 18px; }

.name {
  flex: 1;
  color: rgba(255,255,255,0.8);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.2s;
}

.item-row:hover .name { color: white; }

.size {
  font-size: 10px;
  color: rgba(255,255,255,0.25);
  white-space: nowrap;
}

.children {
  margin-left: 20px;
  border-left: 1px solid rgba(255,255,255,0.08);
  padding-left: 8px;
  margin-top: 2px;
  animation: slideDown 0.25s ease-out;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}

.loading-children {
  padding: 8px 12px;
  color: rgba(255,255,255,0.3);
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.mini-spinner {
  width: 12px;
  height: 12px;
  border: 2px solid rgba(255,255,255,0.1);
  border-top: 2px solid #667eea;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

.empty {
  padding: 8px 12px;
  color: rgba(255,255,255,0.2);
  font-size: 12px;
  font-style: italic;
}
</style>