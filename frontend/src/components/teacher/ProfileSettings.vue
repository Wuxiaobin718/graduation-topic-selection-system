<template>
  <div class="profile-settings">
    <el-card class="info-card">
      <template #header>
        <div class="card-header">
          <span>个人信息</span>
          <el-button
            v-if="!isEditing"
            type="primary"
            size="small"
            @click="startEdit"
          >
            编辑资料
          </el-button>
          <div v-else>
            <el-button size="small" @click="cancelEdit">取消</el-button>
            <el-button
              type="primary"
              size="small"
              :loading="submitting"
              @click="saveProfile"
            >
              保存
            </el-button>
          </div>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="profile-form"
      >
        <el-form-item label="工号">
          <el-input v-model="form.username" disabled />
        </el-form-item>

        <el-form-item label="姓名" prop="name">
          <el-input
            v-model="form.name"
            :disabled="!isEditing"
            placeholder="请输入姓名"
          />
        </el-form-item>

        <el-form-item label="院系" prop="department">
          <el-input
            v-model="form.department"
            :disabled="!isEditing"
            placeholder="请输入院系"
          />
        </el-form-item>

        <el-form-item label="研究方向" prop="research">
          <el-input
            v-model="form.research"
            :disabled="!isEditing"
            type="textarea"
            :rows="3"
            placeholder="请输入研究方向"
          />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="password-card">
      <template #header>
        <div class="card-header">
          <span>修改密码</span>
        </div>
      </template>

      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="120px"
        class="password-form"
      >
        <el-form-item label="当前密码" prop="oldPassword">
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            placeholder="请输入当前密码"
            show-password
          />
        </el-form-item>

        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
          />
        </el-form-item>

        <el-form-item label="确认新密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            :loading="passwordSubmitting"
            @click="changePassword"
          >
            修改密码
          </el-button>
          <el-button @click="resetPasswordForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import axios from 'axios';

const formRef = ref(null);
const passwordFormRef = ref(null);
const isEditing = ref(false);
const submitting = ref(false);
const passwordSubmitting = ref(false);

// 个人信息表单
const form = reactive({
  username: '',
  name: '',
  department: '',
  research: '',
});

// 原始数据备份
let originalData = {};

// 密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
});

// 个人信息验证规则
const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  department: [{ required: true, message: '请输入院系', trigger: 'blur' }],
};

// 密码验证规则
const passwordRules = {
  oldPassword: [{ required: true, message: '请输入当前密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'));
        } else {
          callback();
        }
      },
      trigger: 'blur',
    },
  ],
};

// 加载个人信息
const loadProfile = async () => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get('/api/auth/profile', {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      Object.assign(form, response.data.data);
      originalData = { ...response.data.data };
    }
  } catch (error) {
    ElMessage.error(error.response?.data?.message || '加载个人信息失败');
  }
};

// 开始编辑
const startEdit = () => {
  isEditing.value = true;
};

// 取消编辑
const cancelEdit = () => {
  Object.assign(form, originalData);
  isEditing.value = false;
  formRef.value?.clearValidate();
};

// 保存个人信息
const saveProfile = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async valid => {
    if (!valid) return;

    submitting.value = true;
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put('/api/auth/profile', form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        ElMessage.success('个人信息更新成功');
        isEditing.value = false;
        originalData = { ...form };

        // 更新 localStorage 中的用户信息
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        userInfo.name = form.name;
        localStorage.setItem('userInfo', JSON.stringify(userInfo));
      }
    } catch (error) {
      ElMessage.error(error.response?.data?.message || '更新失败');
    } finally {
      submitting.value = false;
    }
  });
};

// 修改密码
const changePassword = async () => {
  if (!passwordFormRef.value) return;

  await passwordFormRef.value.validate(async valid => {
    if (!valid) return;

    passwordSubmitting.value = true;
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        '/api/auth/password',
        {
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        ElMessage.success('密码修改成功，请重新登录');
        resetPasswordForm();

        // 清除登录信息并跳转到登录页
        setTimeout(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('userInfo');
          window.location.href = '/#/login';
        }, 1500);
      }
    } catch (error) {
      ElMessage.error(error.response?.data?.message || '修改密码失败');
    } finally {
      passwordSubmitting.value = false;
    }
  });
};

// 重置密码表单
const resetPasswordForm = () => {
  passwordForm.oldPassword = '';
  passwordForm.newPassword = '';
  passwordForm.confirmPassword = '';
  passwordFormRef.value?.clearValidate();
};

// 页面加载时获取个人信息
onMounted(() => {
  loadProfile();
});
</script>

<style scoped>
.profile-settings {
  max-width: 800px;
  margin: 0 auto;
}

.info-card,
.password-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
}

.profile-form,
.password-form {
  padding: 20px 0;
}

:deep(.el-input.is-disabled .el-input__wrapper) {
  background-color: #f5f7fa;
}
</style>
