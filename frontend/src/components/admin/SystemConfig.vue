<template>
  <div class="system-config">
    <div class="page-header">
      <h2>系统配置</h2>
      <el-button type="primary" @click="saveConfig" :loading="saving">
        <el-icon><Check /></el-icon>
        保存配置
      </el-button>
    </div>

    <div class="config-container">
      <el-form :model="configForm" label-width="150px" size="large">
        <el-card class="config-card">
          <template #header>
            <div class="card-header">
              <el-icon><Setting /></el-icon>
              <span>基本配置</span>
            </div>
          </template>
          <el-form-item label="系统名称">
            <el-input v-model="configForm.system_name" />
          </el-form-item>
          <el-form-item label="选题开始时间">
            <el-date-picker
              v-model="configForm.selection_start_time"
              type="datetime"
              placeholder="选择开始时间"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="选题结束时间">
            <el-date-picker
              v-model="configForm.selection_end_time"
              type="datetime"
              placeholder="选择结束时间"
              style="width: 100%"
            />
          </el-form-item>
        </el-card>

        <el-card class="config-card">
          <template #header>
            <div class="card-header">
              <el-icon><Files /></el-icon>
              <span>选题规则</span>
            </div>
          </template>
          <el-form-item label="学生最多申请数">
            <el-input-number
              v-model="configForm.max_applications"
              :min="1"
              :max="10"
            />
            <span class="form-tip">学生最多可以申请的课题数量</span>
          </el-form-item>
          <el-form-item label="是否允许撤回">
            <el-switch v-model="configForm.allow_withdraw" />
            <span class="form-tip">学生是否可以撤回已提交的申请</span>
          </el-form-item>
          <el-form-item label="是否自动审核">
            <el-switch v-model="configForm.auto_approve" />
            <span class="form-tip">申请是否自动通过(适用于先到先得模式)</span>
          </el-form-item>
        </el-card>

        <el-card class="config-card">
          <template #header>
            <div class="card-header">
              <el-icon><Bell /></el-icon>
              <span>通知设置</span>
            </div>
          </template>
          <el-form-item label="邮件通知">
            <el-switch v-model="configForm.email_notification" />
            <span class="form-tip">审核结果是否发送邮件通知</span>
          </el-form-item>
          <el-form-item label="公告内容">
            <el-input
              v-model="configForm.announcement"
              type="textarea"
              :rows="4"
              placeholder="输入系统公告内容"
            />
          </el-form-item>
        </el-card>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import axios from 'axios';

const saving = ref(false);

const configForm = reactive({
  system_name: '毕业设计选题系统',
  selection_start_time: '',
  selection_end_time: '',
  max_applications: 3,
  allow_withdraw: true,
  auto_approve: false,
  email_notification: false,
  announcement: '',
});

onMounted(() => {
  loadConfig();
});

const loadConfig = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get('/api/admin/config', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.data.success && response.data.data) {
      Object.assign(configForm, response.data.data);
    }
  } catch (error) {
    console.error('加载配置失败:', error);
    ElMessage.warning('加载配置失败,使用默认配置');
  }
};

const saveConfig = async () => {
  saving.value = true;
  try {
    const token = localStorage.getItem('token');
    const response = await axios.post('/api/admin/config', configForm, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      ElMessage.success('保存成功');
    }
  } catch (error) {
    console.error('保存配置失败:', error);
    ElMessage.error(error.response?.data?.message || '保存配置失败');
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped>
.system-config {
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

.config-container {
  max-width: 800px;
}

.config-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: bold;
}

.form-tip {
  margin-left: 10px;
  color: #999;
  font-size: 12px;
}
</style>
