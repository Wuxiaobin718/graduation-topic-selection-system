<template>
  <div class="my-applications">
    <div class="page-header">
      <h2>我的申请</h2>
      <el-radio-group v-model="statusFilter" @change="loadApplications">
        <el-radio-button label="">全部</el-radio-button>
        <el-radio-button label="pending">待审核</el-radio-button>
        <el-radio-button label="approved">已通过</el-radio-button>
        <el-radio-button label="rejected">已拒绝</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 申请列表 -->
    <el-table :data="applications" stripe v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="topic_title" label="课题标题" min-width="200" />
      <el-table-column prop="teacher_name" label="指导教师" width="120" />
      <el-table-column
        prop="note"
        label="申请理由"
        min-width="200"
        show-overflow-tooltip
      />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">
            {{ getStatusText(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="申请时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column prop="reviewed_at" label="审核时间" width="180">
        <template #default="{ row }">
          {{ row.reviewed_at ? formatDate(row.reviewed_at) : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="row.status === 'pending'"
            size="small"
            type="danger"
            @click="handleWithdraw(row)"
          >
            撤回
          </el-button>
          <el-button v-else size="small" @click="viewDetail(row)"
            >查看</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <!-- 详情对话框 -->
    <el-dialog v-model="dialogVisible" title="申请详情" width="500px">
      <div v-if="selectedApplication" class="detail-content">
        <div class="detail-item">
          <label>课题标题：</label>
          <span>{{ selectedApplication.topic_title }}</span>
        </div>
        <div class="detail-item">
          <label>指导教师：</label>
          <span>{{ selectedApplication.teacher_name }}</span>
        </div>
        <div class="detail-item">
          <label>申请理由：</label>
          <p>{{ selectedApplication.note || '无' }}</p>
        </div>
        <div class="detail-item">
          <label>审核状态：</label>
          <el-tag :type="getStatusType(selectedApplication.status)">
            {{ getStatusText(selectedApplication.status) }}
          </el-tag>
        </div>
        <div class="detail-item">
          <label>申请时间：</label>
          <span>{{ formatDate(selectedApplication.created_at) }}</span>
        </div>
        <div v-if="selectedApplication.reviewed_at" class="detail-item">
          <label>审核时间：</label>
          <span>{{ formatDate(selectedApplication.reviewed_at) }}</span>
        </div>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from 'axios';

const loading = ref(false);
const applications = ref([]);
const statusFilter = ref('');
const dialogVisible = ref(false);
const selectedApplication = ref(null);

onMounted(() => {
  loadApplications();
});

const loadApplications = async () => {
  loading.value = true;
  try {
    const token = localStorage.getItem('token');
    const params = {};
    if (statusFilter.value) {
      params.status = statusFilter.value;
    }

    const response = await axios.get('/api/selections', {
      headers: { Authorization: `Bearer ${token}` },
      params,
    });

    if (response.data.success) {
      applications.value = response.data.data;
    }
  } catch (error) {
    console.error('加载申请失败:', error);
    ElMessage.error('加载申请失败');
  } finally {
    loading.value = false;
  }
};

const handleWithdraw = async row => {
  try {
    await ElMessageBox.confirm('确定要撤回该申请吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    const token = localStorage.getItem('token');
    const response = await axios.delete(`/api/selections/${row.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      ElMessage.success('申请已撤回');
      loadApplications();
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('撤回失败:', error);
      ElMessage.error(error.response?.data?.message || '撤回失败');
    }
  }
};

const viewDetail = row => {
  selectedApplication.value = row;
  dialogVisible.value = true;
};

const getStatusType = status => {
  const typeMap = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger',
    withdrawn: 'info',
  };
  return typeMap[status] || 'info';
};

const getStatusText = status => {
  const textMap = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    withdrawn: '已撤回',
  };
  return textMap[status] || status;
};

const formatDate = dateStr => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
</script>

<style scoped>
.my-applications {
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

.detail-content {
  padding: 10px 0;
}

.detail-item {
  margin-bottom: 16px;
}

.detail-item label {
  font-weight: bold;
  color: #333;
  display: inline-block;
  min-width: 100px;
}

.detail-item p {
  margin: 8px 0 0 0;
  color: #666;
  line-height: 1.6;
}
</style>
