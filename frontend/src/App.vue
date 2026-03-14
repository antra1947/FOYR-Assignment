<template>
  <div class="app">
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="logo">
          <span class="logo-icon">🗂️</span>
          <div>
            <h1>FileVault</h1>
            <p>MEVN File Explorer</p>
          </div>
        </div>
      </div>

      <div class="search-wrapper">
        <span class="search-icon">🔍</span>
        <input
          type="text"
          v-model="searchQuery"
          @input="handleSearch"
          placeholder="Search files and folders..."
          class="search-input"
        />
        <button v-if="searchQuery" class="clear-btn" @click="clearSearch">✕</button>
      </div>

      <div class="stats-row" v-if="stats">
        <div class="stat">
          <span class="stat-num">{{ stats.totalFolders }}</span>
          <span class="stat-label">Folders</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat">
          <span class="stat-num">{{ stats.totalFiles }}</span>
          <span class="stat-label">Files</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat">
          <span class="stat-num">{{ stats.totalItems }}</span>
          <span class="stat-label">Total</span>
        </div>
      </div>

      <div class="tree-label">
        <span>📂 File System</span>
      </div>

      <div class="tree-container">
        <FileExplorer
          :searchResults="searchResults"
          :isSearching="isSearching"
          @file-selected="handleFileSelected"
        />
      </div>
    </aside>

    <main class="main-content">
      <div v-if="!selectedFile" class="empty-state">
        <div class="empty-icon">📁</div>
        <h2>Select a file to preview</h2>
        <p>Click on any file in the sidebar to view its details</p>
        <div class="tips">
          <div class="tip">
            <span>📂</span>
            <span>Click folders to expand them</span>
          </div>
          <div class="tip">
            <span>📄</span>
            <span>Click files to preview details</span>
          </div>
          <div class="tip">
            <span>🔍</span>
            <span>Use search to find files quickly</span>
          </div>
        </div>
      </div>

      <div v-else class="file-preview">
        <div class="preview-header">
          <div class="preview-title">
            <span class="preview-file-icon">{{ getFileIcon(selectedFile.extension) }}</span>
            <div>
              <h2>{{ selectedFile.name }}</h2>
              <p>{{ getFileTypeName(selectedFile.extension) }}</p>
            </div>
          </div>
          <div class="preview-actions">
            <button class="action-pill download" @click="handleDownload">
              ⬇️ Download
            </button>
            <button class="action-pill share" @click="handleShare">
              🔗 Share
            </button>
            <button class="action-pill close" @click="selectedFile = null">
              ✕ Close
            </button>
          </div>
        </div>

        <div class="preview-tabs">
          <button :class="['ptab', { active: activeTab === 'details' }]" @click="activeTab = 'details'">Details</button>
          <button :class="['ptab', { active: activeTab === 'preview' }]" @click="activeTab = 'preview'">Preview</button>
          <button :class="['ptab', { active: activeTab === 'activity' }]" @click="activeTab = 'activity'">Activity</button>
        </div>

        <div class="preview-body">
          <div v-if="activeTab === 'details'" class="details-grid">
            <div class="detail-card">
              <span class="dc-icon">📄</span>
              <div>
                <span class="dc-label">File Type</span>
                <span class="dc-value">{{ getFileTypeName(selectedFile.extension) }}</span>
              </div>
            </div>
            <div class="detail-card">
              <span class="dc-icon">💾</span>
              <div>
                <span class="dc-label">File Size</span>
                <span class="dc-value">{{ selectedFile.size || 'Unknown' }}</span>
              </div>
            </div>
            <div class="detail-card">
              <span class="dc-icon">📅</span>
              <div>
                <span class="dc-label">Created</span>
                <span class="dc-value">{{ formatDate(selectedFile.createdAt) }}</span>
              </div>
            </div>
            <div class="detail-card">
              <span class="dc-icon">🔄</span>
              <div>
                <span class="dc-label">Modified</span>
                <span class="dc-value">{{ formatDate(selectedFile.updatedAt) }}</span>
              </div>
            </div>
            <div class="detail-card full-width">
              <span class="dc-icon">🔑</span>
              <div class="id-row">
                <span class="dc-label">File ID</span>
                <div class="id-copy">
                  <code>{{ selectedFile._id }}</code>
                  <button @click="copyId" class="copy-btn">{{ copied ? '✓ Copied' : 'Copy' }}</button>
                </div>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'preview'" class="preview-content">
            <div class="big-icon">{{ getFileIcon(selectedFile.extension) }}</div>
            <h3>{{ selectedFile.name }}</h3>
            <p class="file-desc">{{ getPreviewText(selectedFile.extension) }}</p>
            <div class="file-tags">
              <span class="tag" v-for="tag in getFileTags(selectedFile.extension)" :key="tag">{{ tag }}</span>
            </div>
          </div>

          <div v-if="activeTab === 'activity'" class="activity-list">
            <div class="activity-item" v-for="(act, i) in getActivity(selectedFile)" :key="i">
              <span class="act-dot"></span>
              <div>
                <span class="act-text">{{ act.text }}</span>
                <span class="act-time">{{ act.time }}</span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="toast" class="toast">{{ toast }}</div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import FileExplorer from './components/FileExplorer.vue'
import axios from 'axios'

const searchQuery = ref('')
const searchResults = ref([])
const isSearching = ref(false)
const stats = ref(null)
const selectedFile = ref(null)
const activeTab = ref('details')
const copied = ref(false)
const toast = ref('')
let searchTimeout = null

const handleSearch = () => {
  clearTimeout(searchTimeout)
  if (searchQuery.value.trim().length < 2) {
    searchResults.value = []
    isSearching.value = false
    return
  }
  isSearching.value = true
  searchTimeout = setTimeout(async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/search?query=${searchQuery.value}`)
      searchResults.value = res.data
    } catch (e) {}
  }, 300)
}

const clearSearch = () => {
  searchQuery.value = ''
  searchResults.value = []
  isSearching.value = false
}

const handleFileSelected = (file) => {
  selectedFile.value = file
  activeTab.value = 'details'
  copied.value = false
}

const copyId = async () => {
  await navigator.clipboard.writeText(selectedFile.value._id)
  copied.value = true
  setTimeout(() => copied.value = false, 2000)
}

const showToast = (msg) => {
  toast.value = msg
  setTimeout(() => toast.value = '', 3000)
}

const handleDownload = () => {
  const content = JSON.stringify({
    name: selectedFile.value.name,
    type: getFileTypeName(selectedFile.value.extension),
    extension: selectedFile.value.extension,
    size: selectedFile.value.size || 'N/A',
    created: formatDate(selectedFile.value.createdAt),
    modified: formatDate(selectedFile.value.updatedAt),
    id: selectedFile.value._id
  }, null, 2)
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${selectedFile.value.name}.json`
  a.click()
  URL.revokeObjectURL(url)
  showToast(`✓ ${selectedFile.value.name} downloaded successfully!`)
}

const handleShare = () => {
  const link = `${window.location.origin}?file=${selectedFile.value._id}`
  navigator.clipboard.writeText(link)
  showToast('✓ Share link copied to clipboard!')
}

const formatDate = (date) => {
  if (!date) return 'Unknown'
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const getFileIcon = (ext) => {
  const map = { pdf: '📄', docx: '📝', xlsx: '📊', pptx: '📊', jpg: '🖼️', png: '🖼️', html: '🌐', css: '🎨', js: '⚡', jsx: '⚛️', json: '📋', vue: '💚', py: '🐍', csv: '📊', txt: '📝', md: '📝', zip: '🗜️', exe: '⚙️', msi: '⚙️' }
  return map[ext] || '📄'
}

const getFileTypeName = (ext) => {
  const map = { pdf: 'PDF Document', docx: 'Word Document', xlsx: 'Excel Spreadsheet', pptx: 'PowerPoint Presentation', jpg: 'JPEG Image', png: 'PNG Image', html: 'HTML Document', css: 'CSS Stylesheet', js: 'JavaScript File', jsx: 'React Component', json: 'JSON Data', vue: 'Vue Component', py: 'Python Script', csv: 'CSV Data File', txt: 'Text File', md: 'Markdown File', zip: 'ZIP Archive', exe: 'Executable', msi: 'Installer Package' }
  return map[ext] || 'Unknown File'
}

const getPreviewText = (ext) => {
  const map = { pdf: 'A portable document format file that preserves formatting across all platforms and devices.', docx: 'A Microsoft Word document with rich text formatting, images, and embedded content.', xlsx: 'An Excel spreadsheet with data tables, formulas, and charts for data analysis.', pptx: 'A PowerPoint presentation with slides, animations, and multimedia content.', jpg: 'A JPEG image optimized for photographs using lossy compression.', png: 'A PNG image with lossless compression and full transparency support.', html: 'An HTML document defining the structure and content of a web page.', css: 'A CSS stylesheet controlling the visual presentation of web pages.', js: 'A JavaScript file containing logic, interactivity, and dynamic behavior.', vue: 'A Vue.js single file component with template, script, and scoped styles.', py: 'A Python script for automation, data processing, or application logic.', json: 'A JSON file for structured data exchange between systems and APIs.', csv: 'A CSV file containing tabular data in comma-separated format.', md: 'A Markdown file with lightweight formatted text syntax.', zip: 'A compressed archive containing multiple files and folders.' }
  return map[ext] || 'A file stored in the system. Click download to save it locally.'
}

const getFileTags = (ext) => {
  const map = { pdf: ['Portable', 'Print-ready', 'Secure'], docx: ['Editable', 'Formatted', 'Collaborative'], xlsx: ['Data', 'Formulas', 'Charts'], jpg: ['Image', 'Compressed', 'Photo'], png: ['Image', 'Transparent', 'Lossless'], js: ['Script', 'Dynamic', 'Frontend'], vue: ['Component', 'Reactive', 'SFC'], py: ['Script', 'Backend', 'Automation'], json: ['Data', 'API', 'Structured'], zip: ['Archive', 'Compressed', 'Bundle'] }
  return map[ext] || ['File', 'Document']
}

const getActivity = (file) => [
  { text: `${file.name} was created`, time: formatDate(file.createdAt) },
  { text: 'File metadata indexed', time: formatDate(file.createdAt) },
  { text: 'Added to file system', time: formatDate(file.updatedAt) }
]

onMounted(async () => {
  try {
    const res = await axios.get('http://localhost:5000/api/stats')
    stats.value = res.data
  } catch (e) {}
})
</script>

<style scoped>
.app {
  display: flex;
  height: 100vh;
  background: #f0f2f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  overflow: hidden;
}

.sidebar {
  width: 320px;
  min-width: 320px;
  background: #1e1e2e;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 4px 0 20px rgba(0,0,0,0.2);
}

.sidebar-header {
  padding: 24px 20px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  font-size: 32px;
}

.logo h1 {
  color: white;
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.logo p {
  color: rgba(255,255,255,0.4);
  font-size: 11px;
  margin: 0;
}

.search-wrapper {
  margin: 16px;
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 12px;
  font-size: 14px;
}

.search-input {
  width: 100%;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px;
  padding: 10px 36px 10px 36px;
  color: white;
  font-size: 13px;
  outline: none;
  transition: all 0.2s;
}

.search-input::placeholder { color: rgba(255,255,255,0.3); }
.search-input:focus { background: rgba(255,255,255,0.12); border-color: #667eea; }

.clear-btn {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  color: rgba(255,255,255,0.4);
  cursor: pointer;
  font-size: 12px;
}

.stats-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 12px 20px;
  background: rgba(255,255,255,0.04);
  margin: 0 16px;
  border-radius: 10px;
}

.stat { text-align: center; }
.stat-num { display: block; color: #667eea; font-size: 18px; font-weight: 700; }
.stat-label { color: rgba(255,255,255,0.4); font-size: 10px; text-transform: uppercase; }
.stat-divider { width: 1px; height: 30px; background: rgba(255,255,255,0.1); }

.tree-label {
  padding: 16px 20px 8px;
  color: rgba(255,255,255,0.3);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.tree-container {
  flex: 1;
  overflow-y: auto;
  padding: 0 8px 16px;
}

.tree-container::-webkit-scrollbar { width: 4px; }
.tree-container::-webkit-scrollbar-track { background: transparent; }
.tree-container::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }

.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 32px;
  position: relative;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  color: #666;
}

.empty-icon { font-size: 80px; margin-bottom: 24px; opacity: 0.5; }
.empty-state h2 { font-size: 24px; color: #333; margin-bottom: 8px; }
.empty-state p { color: #999; margin-bottom: 32px; }

.tips { display: flex; flex-direction: column; gap: 12px; }
.tip { display: flex; align-items: center; gap: 12px; background: white; padding: 14px 20px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); font-size: 14px; color: #555; }

.file-preview {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.08);
  overflow: hidden;
  position: relative;
}

.preview-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 28px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.preview-title { display: flex; align-items: center; gap: 16px; }
.preview-file-icon { font-size: 48px; }
.preview-title h2 { color: white; font-size: 22px; margin: 0 0 4px; }
.preview-title p { color: rgba(255,255,255,0.7); font-size: 13px; margin: 0; }

.preview-actions { display: flex; gap: 10px; flex-wrap: wrap; }

.action-pill {
  padding: 10px 20px;
  border-radius: 25px;
  border: none;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.action-pill.download { background: #28a745; color: white; }
.action-pill.download:hover { background: #218838; transform: translateY(-2px); }
.action-pill.share { background: rgba(255,255,255,0.2); color: white; border: 1px solid rgba(255,255,255,0.3); }
.action-pill.share:hover { background: rgba(255,255,255,0.3); transform: translateY(-2px); }
.action-pill.close { background: rgba(255,255,255,0.1); color: white; }
.action-pill.close:hover { background: rgba(255,0,0,0.3); }

.preview-tabs {
  display: flex;
  border-bottom: 2px solid #f0f2f5;
  padding: 0 32px;
  background: #fafafa;
}

.ptab {
  padding: 16px 24px;
  background: none;
  border: none;
  font-size: 14px;
  font-weight: 500;
  color: #999;
  cursor: pointer;
  border-bottom: 3px solid transparent;
  margin-bottom: -2px;
  transition: all 0.2s;
}

.ptab:hover { color: #667eea; }
.ptab.active { color: #667eea; border-bottom-color: #667eea; }

.preview-body { padding: 32px; }

.details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.detail-card {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  border: 1px solid #e9ecef;
  transition: all 0.2s;
}

.detail-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
.detail-card.full-width { grid-column: 1 / -1; }
.dc-icon { font-size: 28px; }
.dc-label { display: block; font-size: 11px; color: #999; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
.dc-value { font-size: 15px; color: #333; font-weight: 600; }

.id-row { flex: 1; }
.id-copy { display: flex; align-items: center; gap: 10px; margin-top: 6px; }
.id-copy code { font-size: 12px; color: #667eea; background: white; padding: 6px 12px; border-radius: 6px; border: 1px solid #e9ecef; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.copy-btn { background: #667eea; color: white; border: none; padding: 6px 14px; border-radius: 6px; font-size: 12px; cursor: pointer; white-space: nowrap; transition: all 0.2s; }
.copy-btn:hover { background: #5568d3; }

.preview-content { text-align: center; padding: 20px 0; }
.big-icon { font-size: 100px; margin-bottom: 20px; animation: float 3s ease-in-out infinite; }
@keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
.preview-content h3 { font-size: 22px; color: #333; margin-bottom: 12px; }
.file-desc { color: #666; line-height: 1.7; max-width: 500px; margin: 0 auto 24px; }
.file-tags { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
.tag { background: linear-gradient(135deg, #667eea20, #764ba220); color: #667eea; padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: 600; border: 1px solid #667eea30; }

.activity-list { display: flex; flex-direction: column; gap: 0; }
.activity-item { display: flex; align-items: flex-start; gap: 16px; padding: 16px 0; border-bottom: 1px solid #f0f2f5; }
.act-dot { width: 10px; height: 10px; background: #667eea; border-radius: 50%; margin-top: 5px; flex-shrink: 0; }
.act-text { display: block; font-size: 14px; color: #333; margin-bottom: 4px; }
.act-time { font-size: 12px; color: #999; }

.toast {
  position: fixed;
  bottom: 32px;
  right: 32px;
  background: #333;
  color: white;
  padding: 14px 24px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 8px 24px rgba(0,0,0,0.2);
  animation: slideUp 0.3s ease;
  z-index: 9999;
}

@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

@media (max-width: 768px) {
  .app { flex-direction: column; }
  .sidebar { width: 100%; min-width: unset; height: 50vh; }
  .main-content { padding: 16px; }
  .preview-header { padding: 20px; }
}
</style>
