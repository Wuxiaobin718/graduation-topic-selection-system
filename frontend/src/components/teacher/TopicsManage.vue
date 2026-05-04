<template>
  <div class="topics-manage">
    <div class="page-header">
      <h2>我的课题</h2>
      <el-button type="primary" @click="showCreateDialog">
        <el-icon><Plus /></el-icon>
        创建课题
      </el-button>
    </div>

    <!-- 课题列表 -->
    <el-table :data="topics" stripe v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="课题标题" min-width="200" />
      <el-table-column
        prop="description"
        label="描述"
        min-width="250"
        show-overflow-tooltip
      />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'open' ? 'success' : 'info'">
            {{ row.status === 'open' ? '开放' : '关闭' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="创建时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="250" fixed="right">
        <template #default="{ row }">
          <el-button size="small" @click="handleEdit(row)">编辑</el-button>
          <el-button
            size="small"
            :type="row.status === 'open' ? 'warning' : 'success'"
            @click="toggleStatus(row)"
          >
            {{ row.status === 'open' ? '关闭' : '开放' }}
          </el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <!-- 创建/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="课题标题" prop="title">
          <el-input
            v-model="form.title"
            placeholder="请输入课题标题"
            maxlength="120"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="课题描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="5"
            placeholder="请输入课题描述、要求等信息"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">
          {{ submitting ? '提交中...' : '确定' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from 'axios';

const loading = ref(false);
const submitting = ref(false);
const topics = ref([]);
const dialogVisible = ref(false);
const dialogTitle = ref('创建课题');
const isEditing = ref(false);
const editingId = ref(null);
const formRef = ref(null);

const form = reactive({
  title: '',
  description: '',
});

const rules = {
  title: [
    { required: true, message: '请输入课题标题', trigger: 'blur' },
    {
      min: 5,
      max: 120,
      message: '标题长度在 5 到 120 个字符',
      trigger: 'blur',
    },
  ],
};

onMounted(() => {
  loadTopics();
});

const loadTopics = async () => {
  loading.value = true;
  try {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const response = await axios.get('/api/topics', {
      params: { teacher_id: userInfo.username },
    });
    if (response.data.success) {
      topics.value = response.data.data;
    }
  } catch (error) {
    console.error('加载课题失败:', error);
    ElMessage.error('加载课题失败');
  } finally {
    loading.value = false;
  }
};

const showCreateDialog = () => {
  dialogTitle.value = '创建课题';
  isEditing.value = false;
  dialogVisible.value = true;
};

const handleEdit = row => {
  dialogTitle.value = '编辑课题';
  isEditing.value = true;
  editingId.value = row.id;
  form.title = row.title;
  form.description = row.description || '';
  dialogVisible.value = true;
};

const toggleStatus = async row => {
  const newStatus = row.status === 'open' ? 'closed' : 'open';
  const actionText = newStatus === 'open' ? '开放' : '关闭';

  try {
    await ElMessageBox.confirm(
      `确定要${actionText}课题"${row.title}"吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const token = localStorage.getItem('token');
    const response = await axios.put(
      `/api/topics/${row.id}`,
      { status: newStatus },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (response.data.success) {
      ElMessage.success(`课题已${actionText}`);
      loadTopics();
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('更新状态失败:', error);
      ElMessage.error('操作失败');
    }
  }
};

const handleDelete = async row => {
  try {
    await ElMessageBox.confirm(
      `确定要删除课题"${row.title}"吗？此操作不可恢复！`,
      '警告',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'error',
      }
    );

    const token = localStorage.getItem('token');
    const response = await axios.delete(`/api/topics/${row.id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      ElMessage.success('课题已删除');
      loadTopics();
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error);
      ElMessage.error('删除失败');
    }
  }
};

const submitForm = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async valid => {
    if (!valid) return;

    submitting.value = true;
    try {
      const token = localStorage.getItem('token');
      let response;

      if (isEditing.value) {
        response = await axios.put(`/api/topics/${editingId.value}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        response = await axios.post('/api/topics', form, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      if (response.data.success) {
        ElMessage.success(isEditing.value ? '课题更新成功' : '课题创建成功');
        dialogVisible.value = false;
        loadTopics();
      }
    } catch (error) {
      console.error('提交失败:', error);
      ElMessage.error(error.response?.data?.message || '操作失败');
    } finally {
      submitting.value = false;
    }
  });
};

const resetForm = () => {
  form.title = '';
  form.description = '';
  if (formRef.value) {
    formRef.value.resetFields();
  }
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
.topics-manage {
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
</style>
