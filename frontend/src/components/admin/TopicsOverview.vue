<template>
  <div class="topics-overview">
    <div class="page-header">
      <h2>课题总览</h2>
      <el-button @click="loadTopics" :loading="loading">
        <el-icon><Refresh /></el-icon>
        刷新
      </el-button>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background: #e3f2fd">
          <el-icon :size="32" color="#2196f3"><Document /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">总课题数</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #e8f5e9">
          <el-icon :size="32" color="#4caf50"><CircleCheck /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.open }}</div>
          <div class="stat-label">开放中</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #fce4ec">
          <el-icon :size="32" color="#e91e63"><Lock /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.closed }}</div>
          <div class="stat-label">已关闭</div>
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
        <el-option label="开放" value="open" />
        <el-option label="关闭" value="closed" />
      </el-select>
      <el-input
        v-model="searchKeyword"
        placeholder="搜索课题标题或教师"
        clearable
        style="width: 250px"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <!-- 课题列表 -->
    <el-table v-loading="loading" :data="filteredTopics" stripe border>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="课题标题" min-width="200" />
      <el-table-column prop="teacher_name" label="指导教师" width="120" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'open' ? 'success' : 'info'">
            {{ row.status === 'open' ? '开放' : '关闭' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="申请数" width="100">
        <template #default="{ row }">
          <el-button type="primary" link @click="viewApplications(row)">
            {{ row.application_count || 0 }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="创建时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150">
        <template #default="{ row }">
          <el-button
            type="primary"
            size="small"
            link
            @click="toggleStatus(row)"
          >
            {{ row.status === 'open' ? '关闭' : '开放' }}
          </el-button>
          <el-button
            type="danger"
            size="small"
            link
            @click="deleteTopic(row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 申请详情对话框 -->
    <el-dialog v-model="appDialogVisible" title="申请详情" width="800px">
      <el-table :data="applications" stripe>
        <el-table-column prop="student_name" label="学生姓名" width="120" />
        <el-table-column prop="student_id" label="学号" width="150" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusName(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="note" label="申请理由" min-width="200" />
        <el-table-column prop="created_at" label="申请时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from 'axios';

const loading = ref(false);
const topics = ref([]);
const filterStatus = ref('');
const searchKeyword = ref('');
const appDialogVisible = ref(false);
const applications = ref([]);

const stats = reactive({
  total: 0,
  open: 0,
  closed: 0,
});

const filteredTopics = computed(() => {
  let result = topics.value;
  if (filterStatus.value) {
    result = result.filter(topic => topic.status === filterStatus.value);
  }
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase();
    result = result.filter(
      topic =>
        topic.title.toLowerCase().includes(keyword) ||
        topic.teacher_name?.toLowerCase().includes(keyword)
    );
  }
  return result;
});

onMounted(() => {
  loadTopics();
});

const loadTopics = async () => {
  loading.value = true;
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get('/api/admin/topics', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.data.success) {
      topics.value = response.data.data;
      updateStats();
    }
  } catch (error) {
    console.error('加载课题失败:', error);
    ElMessage.error('加载课题失败');
  } finally {
    loading.value = false;
  }
};

const updateStats = () => {
  stats.total = topics.value.length;
  stats.open = topics.value.filter(t => t.status === 'open').length;
  stats.closed = topics.value.filter(t => t.status === 'closed').length;
};

const toggleStatus = async row => {
  const newStatus = row.status === 'open' ? 'closed' : 'open';
  const action = newStatus === 'open' ? '开放' : '关闭';

  try {
    await ElMessageBox.confirm(`确定要${action}该课题吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    const token = localStorage.getItem('token');
    const response = await axios.put(
      `/api/admin/topics/${row.id}/status`,
      { status: newStatus },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (response.data.success) {
      ElMessage.success(`${action}成功`);
      loadTopics();
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('操作失败:', error);
      ElMessage.error(error.response?.data?.message || '操作失败');
    }
  }
};

const deleteTopic = async row => {
  try {
    await ElMessageBox.confirm(
      `确定要删除课题"${row.title}"吗？此操作不可恢复！`,
      '删除课题',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'error',
      }
    );

    const token = localStorage.getItem('token');
    const response = await axios.delete(`/api/admin/topics/${row.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      ElMessage.success('删除成功');
      loadTopics();
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error);
      ElMessage.error(error.response?.data?.message || '删除失败');
    }
  }
};

const viewApplications = async row => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get(`/api/admin/topics/${row.id}/selections`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.data.success) {
      applications.value = response.data.data;
      appDialogVisible.value = true;
    }
  } catch (error) {
    console.error('加载申请信息失败:', error);
    ElMessage.error('加载申请信息失败');
  }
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

const formatDate = dateStr => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN');
};
</script>

<style scoped>
.topics-overview {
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
</style>
