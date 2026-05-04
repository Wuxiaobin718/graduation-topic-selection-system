<template>
  <div class="selections-manage">
    <div class="page-header">
      <h2>选题管理</h2>
      <el-button @click="loadSelections" :loading="loading">
        <el-icon><Refresh /></el-icon>
        刷新
      </el-button>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background: #fff3e0">
          <el-icon :size="32" color="#ff9800"><Clock /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.pending }}</div>
          <div class="stat-label">待审核</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #e8f5e9">
          <el-icon :size="32" color="#4caf50"><CircleCheck /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.approved }}</div>
          <div class="stat-label">已通过</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #ffebee">
          <el-icon :size="32" color="#f44336"><CircleClose /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.rejected }}</div>
          <div class="stat-label">已拒绝</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #f5f5f5">
          <el-icon :size="32" color="#9e9e9e"><RefreshLeft /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.withdrawn }}</div>
          <div class="stat-label">已撤回</div>
        </div>
      </div>
    </div>

    <!-- 筛选条件 -->
    <div class="filter-bar">
      <el-select
        v-model="filterStatus"
        placeholder="按状态筛选"
        clearable
        style="width: 150px"
      >
        <el-option label="待审核" value="pending" />
        <el-option label="已通过" value="approved" />
        <el-option label="已拒绝" value="rejected" />
        <el-option label="已撤回" value="withdrawn" />
      </el-select>
      <el-input
        v-model="searchKeyword"
        placeholder="搜索学生或课题"
        clearable
        style="width: 250px"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <!-- 选题列表 -->
    <el-table v-loading="loading" :data="filteredSelections" stripe border>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="student_name" label="学生" width="120" />
      <el-table-column prop="student_id" label="学号" width="150" />
      <el-table-column prop="topic_title" label="课题标题" min-width="200" />
      <el-table-column prop="teacher_name" label="指导教师" width="120" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusTagType(row.status)">
            {{ getStatusName(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="note" label="申请理由" min-width="150" />
      <el-table-column prop="created_at" label="申请时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" link @click="viewDetail(row)">
            查看
          </el-button>
          <el-button
            v-if="row.status !== 'withdrawn'"
            type="danger"
            size="small"
            link
            @click="deleteSelection(row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="选题申请详情" width="600px">
      <div v-if="currentSelection" class="detail-content">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="申请ID">
            {{ currentSelection.id }}
          </el-descriptions-item>
          <el-descriptions-item label="学生">
            {{ currentSelection.student_name }} ({{ currentSelection.student_id }})
          </el-descriptions-item>
          <el-descriptions-item label="课题">
            {{ currentSelection.topic_title }}
          </el-descriptions-item>
          <el-descriptions-item label="指导教师">
            {{ currentSelection.teacher_name }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTagType(currentSelection.status)">
              {{ getStatusName(currentSelection.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="申请理由">
            {{ currentSelection.note || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="申请时间">
            {{ formatDate(currentSelection.created_at) }}
          </el-descriptions-item>
          <el-descriptions-item
            v-if="currentSelection.reviewed_at"
            label="审核时间"
          >
            {{ formatDate(currentSelection.reviewed_at) }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from 'axios';

const loading = ref(false);
const selections = ref([]);
const filterStatus = ref('');
const searchKeyword = ref('');
const detailVisible = ref(false);
const currentSelection = ref(null);

const stats = reactive({
  pending: 0,
  approved: 0,
  rejected: 0,
  withdrawn: 0,
});

const filteredSelections = computed(() => {
  let result = selections.value;
  if (filterStatus.value) {
    result = result.filter(sel => sel.status === filterStatus.value);
  }
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase();
    result = result.filter(
      sel =>
        sel.student_name.toLowerCase().includes(keyword) ||
        sel.student_id.toLowerCase().includes(keyword) ||
        sel.topic_title.toLowerCase().includes(keyword)
    );
  }
  return result;
});

onMounted(() => {
  loadSelections();
});

const loadSelections = async () => {
  loading.value = true;
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get('/api/admin/selections', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.data.success) {
      selections.value = response.data.data;
      updateStats();
    }
  } catch (error) {
    console.error('加载选题数据失败:', error);
    ElMessage.error('加载选题数据失败');
  } finally {
    loading.value = false;
  }
};

const updateStats = () => {
  stats.pending = selections.value.filter(s => s.status === 'pending').length;
  stats.approved = selections.value.filter(s => s.status === 'approved').length;
  stats.rejected = selections.value.filter(s => s.status === 'rejected').length;
  stats.withdrawn = selections.value.filter(
    s => s.status === 'withdrawn'
  ).length;
};

const getStatusTagType = status => {
  const typeMap = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    withdrawn: 'info',
  };
  return typeMap[status] || '';
};

const getStatusName = status => {
  const nameMap = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    withdrawn: '已撤回',
  };
  return nameMap[status] || status;
};

const viewDetail = row => {
  currentSelection.value = row;
  detailVisible.value = true;
};

const deleteSelection = async row => {
  try {
    await ElMessageBox.confirm(
      `确定要删除该选题申请记录吗？此操作不可恢复！`,
      '删除申请',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'error',
      }
    );

    const token = localStorage.getItem('token');
    const response = await axios.delete(`/api/admin/selections/${row.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      ElMessage.success('删除成功');
      loadSelections();
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error);
      ElMessage.error(error.response?.data?.message || '删除失败');
    }
  }
};

const formatDate = dateStr => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN');
};
</script>

<style scoped>
.selections-manage {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  border: 1px solid #e4e7ed;
  transition: box-shadow 0.3s;
}

.stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-top: 8px;
}

.filter-bar {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.detail-content {
  padding: 10px 0;
}
</style>
