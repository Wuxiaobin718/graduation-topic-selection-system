<template>
  <div class="topics-browse">
    <div class="page-header">
      <h2>浏览课题</h2>
      <el-input
        v-model="searchKeyword"
        placeholder="搜索课题标题或教师姓名"
        clearable
        style="width: 300px"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <!-- 课题卡片列表 -->
    <div v-loading="loading" class="topics-grid">
      <div v-for="topic in filteredTopics" :key="topic.id" class="topic-card">
        <div class="card-header">
          <h3 class="topic-title">{{ topic.title }}</h3>
          <el-tag type="success">可选</el-tag>
        </div>
        <div class="card-body">
          <p class="topic-description">{{ topic.description || '暂无描述' }}</p>
          <div class="topic-info">
            <div class="info-item">
              <el-icon><User /></el-icon>
              <span>{{ topic.teacher_name }}</span>
            </div>
            <div class="info-item">
              <el-icon><Calendar /></el-icon>
              <span>{{ formatDate(topic.created_at) }}</span>
            </div>
          </div>
        </div>
        <div class="card-footer">
          <el-button type="primary" @click="applyTopic(topic)"
            >申请该课题</el-button
          >
        </div>
      </div>

      <el-empty v-if="filteredTopics.length === 0" description="暂无开放课题" />
    </div>

    <!-- 申请对话框 -->
    <el-dialog v-model="dialogVisible" title="申请选题" width="500px">
      <el-form
        :model="applyForm"
        :rules="applyRules"
        ref="formRef"
        label-width="100px"
      >
        <el-form-item label="课题标题">
          <span>{{ selectedTopic?.title }}</span>
        </el-form-item>
        <el-form-item label="指导教师">
          <span>{{ selectedTopic?.teacher_name }}</span>
        </el-form-item>
        <el-form-item label="申请理由" prop="note">
          <el-input
            v-model="applyForm.note"
            type="textarea"
            :rows="5"
            placeholder="请简要说明您选择该课题的理由"
            maxlength="255"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitApply">
          {{ submitting ? '提交中...' : '提交申请' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import axios from 'axios';

const loading = ref(false);
const submitting = ref(false);
const topics = ref([]);
const searchKeyword = ref('');
const dialogVisible = ref(false);
const selectedTopic = ref(null);
const formRef = ref(null);

const applyForm = reactive({
  note: '',
});

const applyRules = {
  note: [{ required: true, message: '请填写申请理由', trigger: 'blur' }],
};

const filteredTopics = computed(() => {
  if (!searchKeyword.value) return topics.value;
  const keyword = searchKeyword.value.toLowerCase();
  return topics.value.filter(
    topic =>
      topic.title.toLowerCase().includes(keyword) ||
      topic.teacher_name?.toLowerCase().includes(keyword)
  );
});

onMounted(() => {
  loadTopics();
});

const loadTopics = async () => {
  loading.value = true;
  try {
    const response = await axios.get('/api/topics', {
      params: { status: 'open' },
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

const applyTopic = topic => {
  selectedTopic.value = topic;
  applyForm.note = '';
  dialogVisible.value = true;
};

const submitApply = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async valid => {
    if (!valid) return;

    submitting.value = true;
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        '/api/selections',
        {
          topic_id: selectedTopic.value.id,
          note: applyForm.note,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        ElMessage.success('申请提交成功');
        dialogVisible.value = false;
      }
    } catch (error) {
      console.error('申请失败:', error);
      ElMessage.error(error.response?.data?.message || '申请失败');
    } finally {
      submitting.value = false;
    }
  });
};

const formatDate = dateStr => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN');
};
</script>

<style scoped>
.topics-browse {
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

.topics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.topic-card {
  background: white;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  overflow: hidden;
  transition: box-shadow 0.3s;
}

.topic-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.topic-title {
  margin: 0;
  font-size: 18px;
  color: #333;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-body {
  padding: 16px;
}

.topic-description {
  color: #666;
  font-size: 14px;
  margin: 0 0 12px 0;
  min-height: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
}

.topic-info {
  display: flex;
  gap: 16px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #999;
  font-size: 13px;
}

.card-footer {
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
  text-align: right;
}
</style>
