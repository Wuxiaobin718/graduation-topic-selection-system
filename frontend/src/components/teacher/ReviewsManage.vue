<template>
  <div class="reviews-manage">
    <div class="page-header">
      <h2>申请审核</h2>
      <el-radio-group v-model="statusFilter" @change="loadSelections">
        <el-radio-button label="">全部</el-radio-button>
        <el-radio-button label="pending">待审核</el-radio-button>
        <el-radio-button label="approved">已通过</el-radio-button>
        <el-radio-button label="rejected">已拒绝</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 申请列表 -->
    <el-table :data="selections" stripe v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="topic_title" label="课题标题" min-width="200" />
      <el-table-column prop="student_name" label="学生姓名" width="120" />
      <el-table-column prop="student_id" label="学号" width="120" />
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
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <template v-if="row.status === 'pending'">
            <el-button
              size="small"
              type="success"
              @click="handleReview(row, 'approved')"
            >
              通过
            </el-button>
            <el-button
              size="small"
              type="danger"
              @click="handleReview(row, 'rejected')"
            >
              拒绝
            </el-button>
          </template>
          <span v-else class="reviewed-text">已审核</span>
        </template>
      </el-table-column>
    </el-table>

    <!-- 审核对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="reviewForm" label-width="100px">
        <el-form-item label="审核意见">
          <el-input
            v-model="reviewForm.note"
            type="textarea"
            :rows="4"
            :placeholder="
              reviewForm.status === 'approved'
                ? '可填写指导建议（选填）'
                : '请填写拒绝理由'
            "
            maxlength="255"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitReview">
          {{ submitting ? '提交中...' : '确定' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import axios from 'axios';

const loading = ref(false);
const submitting = ref(false);
const selections = ref([]);
const statusFilter = ref('');
const dialogVisible = ref(false);
const dialogTitle = ref('');
const currentSelectionId = ref(null);

const reviewForm = reactive({
  status: '',
  note: '',
});

onMounted(() => {
  loadSelections();
});

const loadSelections = async () => {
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
      selections.value = response.data.data;
    }
  } catch (error) {
    console.error('加载申请失败:', error);
    ElMessage.error('加载申请失败');
  } finally {
    loading.value = false;
  }
};

const handleReview = (row, status) => {
  currentSelectionId.value = row.id;
  reviewForm.status = status;
  reviewForm.note = '';
  dialogTitle.value = status === 'approved' ? '通过申请' : '拒绝申请';
  dialogVisible.value = true;
};

const submitReview = async () => {
  if (reviewForm.status === 'rejected' && !reviewForm.note.trim()) {
    ElMessage.warning('请填写拒绝理由');
    return;
  }

  submitting.value = true;
  try {
    const token = localStorage.getItem('token');
    const response = await axios.put(
      `/api/selections/${currentSelectionId.value}`,
      {
        status: reviewForm.status,
        note: reviewForm.note || null,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (response.data.success) {
      ElMessage.success('审核完成');
      dialogVisible.value = false;
      loadSelections();
    }
  } catch (error) {
    console.error('审核失败:', error);
    ElMessage.error(error.response?.data?.message || '审核失败');
  } finally {
    submitting.value = false;
  }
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
.reviews-manage {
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

.reviewed-text {
  color: #999;
  font-size: 14px;
}
</style>
