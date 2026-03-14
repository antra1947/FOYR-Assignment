<template>
  <div class="file-explorer">
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Loading...</p>
    </div>

    <div v-else-if="error" class="error">{{ error }}</div>

    <div v-else-if="props.isSearching && props.searchResults.length > 0" class="search-results">
      <p class="results-label">{{ props.searchResults.length }} results found</p>
      <div
        class="result-item"
        v-for="item in props.searchResults"
        :key="item._id"
        @click="handleClick(item)"
      >
        <span class="r-icon">{{ item.type === 'folder' ? '📁' : getFileIcon(item.extension) }}</span>
        <span class="r-name">{{ item.name }}</span>
        <span v-if="item.size" class="r-size">{{ item.size }}</span>
      </div>
    </div>

    <div v-else-if="props.isSearching && props.searchResults.length === 0" class="no-results">
      <p>No results found</p>
    </div>

    <div v-else class="tree">
      <TreeItem
        v-for="item in items"
        :key="item._id"
        :item="item"
        @file-click="handleClick"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import TreeItem from './TreeItem.vue'
import { fetchRootItems } from '../services/api'

const props = defineProps({
  searchResults: { type: Array, default: () => [] },
  isSearching: { type: Boolean, default: false }
})

const emit = defineEmits(['file-selected'])

const items = ref([])
const loading = ref(true)
const error = ref(null)

const handleClick = (item) => {
  if (item.type === 'file') {
    emit('file-selected', item)
  }
}

const getFileIcon = (ext) => {
  const map = { pdf: '📄', docx: '📝', xlsx: '📊', pptx: '📊', jpg: '🖼️', png: '🖼️', html: '🌐', css: '🎨', js: '⚡', jsx: '⚛️', json: '📋', vue: '💚', py: '🐍', csv: '📊', txt: '📝', md: '📝', zip: '🗜️', exe: '⚙️', msi: '⚙️' }
  return map[ext] || '📄'
}

onMounted(async () => {
  try {
    items.value = await fetchRootItems()
  } catch (err) {
    error.value = 'Failed to load. Make sure the backend is running.'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.file-explorer { font-size: 13px; }

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  color: rgba(255,255,255,0.4);
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid rgba(255,255,255,0.1);
  border-top: 3px solid #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

.error {
  padding: 16px;
  background: rgba(255,0,0,0.1);
  color: #ff6b6b;
  border-radius: 8px;
  font-size: 12px;
  margin: 8px;
}

.results-label {
  color: rgba(255,255,255,0.4);
  font-size: 11px;
  padding: 8px 12px 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.result-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border-radius: 8px;
  gap: 10px;
  cursor: pointer;
  transition: all 0.2s;
}

.result-item:hover { background: rgba(255,255,255,0.08); }
.r-icon { font-size: 16px; }
.r-name { flex: 1; color: rgba(255,255,255,0.85); font-weight: 500; }
.r-size { font-size: 11px; color: rgba(255,255,255,0.3); }

.no-results {
  text-align: center;
  padding: 32px;
  color: rgba(255,255,255,0.3);
  font-size: 13px;
}
</style>
