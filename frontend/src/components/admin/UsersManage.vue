<template>
  <div class="users-manage">
    <div class="page-header">
      <h2>用户管理</h2>
      <el-button type="primary" @click="openAddDialog">
        <el-icon><Plus /></el-icon>
        添加用户
      </el-button>
    </div>

    <!-- 筛选条件 -->
    <div class="filter-bar">
      <el-select
        v-model="filterRole"
        placeholder="按角色筛选"
        clearable
        style="width: 150px"
      >
        <el-option label="学生" value="student" />
        <el-option label="教师" value="teacher" />
        <el-option label="管理员" value="admin" />
      </el-select>
      <el-input
        v-model="searchKeyword"
        placeholder="搜索用户名或姓名"
        clearable
        style="width: 250px"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <!-- 用户列表 -->
    <el-table v-loading="loading" :data="filteredUsers" stripe border>
      <el-table-column prop="username" label="账号" width="150" />
      <el-table-column prop="name" label="姓名" width="150" />
      <el-table-column label="角色" width="120">
        <template #default="{ row }">
          <el-tag :type="getRoleTagType(row.role)">
            {{ getRoleName(row.role) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="创建时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button
            type="primary"
            size="small"
            link
            @click="openEditDialog(row)"
          >
            编辑
          </el-button>
          <el-button
            type="primary"
            size="small"
            link
            @click="resetPassword(row)"
          >
            重置密码
          </el-button>
          <el-button type="danger" size="small" link @click="deleteUser(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加/编辑用户对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogType === 'add' ? '添加用户' : '编辑用户'"
      width="500px"
    >
      <el-form
        :model="userForm"
        :rules="userRules"
        ref="formRef"
        label-width="100px"
      >
        <el-form-item label="账号" prop="username">
          <el-input
            v-model="userForm.username"
            :disabled="dialogType === 'edit'"
            placeholder="学号/工号"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="userForm.name" placeholder="真实姓名" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="userForm.role" style="width: 100%">
            <el-option label="学生" value="student" />
            <el-option label="教师" value="teacher" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item
          v-if="dialogType === 'add'"
          label="初始密码"
          prop="password"
        >
          <el-input
            v-model="userForm.password"
            type="password"
            placeholder="默认为123456"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitUser">
          {{ submitting ? '提交中...' : '确定' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from 'axios';

const loading = ref(false);
const submitting = ref(false);
const users = ref([]);
const filterRole = ref('');
const searchKeyword = ref('');
const dialogVisible = ref(false);
const dialogType = ref('add');
const formRef = ref(null);

const userForm = reactive({
  username: '',
  name: '',
  role: 'student',
  password: '123456',
});

const userRules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
};

const filteredUsers = computed(() => {
  let result = users.value;
  if (filterRole.value) {
    result = result.filter(user => user.role === filterRole.value);
  }
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase();
    result = result.filter(
      user =>
        user.username.toLowerCase().includes(keyword) ||
        user.name.toLowerCase().includes(keyword)
    );
  }
  return result;
});

onMounted(() => {
  loadUsers();
});

const loadUsers = async () => {
  loading.value = true;
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get('/api/admin/users', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.data.success) {
      users.value = response.data.data;
    }
  } catch (error) {
    console.error('加载用户失败:', error);
    ElMessage.error('加载用户失败');
  } finally {
    loading.value = false;
  }
};

const getRoleTagType = role => {
  const typeMap = {
    student: '',
    teacher: 'success',
    admin: 'danger',
  };
  return typeMap[role] || '';
};

const getRoleName = role => {
  const nameMap = {
    student: '学生',
    teacher: '教师',
    admin: '管理员',
  };
  return nameMap[role] || role;
};

const openAddDialog = () => {
  dialogType.value = 'add';
  Object.assign(userForm, {
    username: '',
    name: '',
    role: 'student',
    password: '123456',
  });
  dialogVisible.value = true;
};

const openEditDialog = row => {
  dialogType.value = 'edit';
  Object.assign(userForm, {
    username: row.username,
    name: row.name,
    role: row.role,
  });
  dialogVisible.value = true;
};

const submitUser = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async valid => {
    if (!valid) return;

    submitting.value = true;
    try {
      const token = localStorage.getItem('token');
      const url =
        dialogType.value === 'add'
          ? '/api/admin/users'
          : `/api/admin/users/${userForm.username}`;
      const method = dialogType.value === 'add' ? 'post' : 'put';

      const response = await axios({
        method,
        url,
        data: userForm,
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '修改成功');
        dialogVisible.value = false;
        loadUsers();
      }
    } catch (error) {
      console.error('操作失败:', error);
      ElMessage.error(error.response?.data?.message || '操作失败');
    } finally {
      submitting.value = false;
    }
  });
};

const resetPassword = async row => {
  try {
    await ElMessageBox.confirm(
      `确定要将用户 ${row.name}(${row.username}) 的密码重置为 123456 吗？`,
      '重置密码',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    const token = localStorage.getItem('token');
    const response = await axios.put(
      `/api/admin/users/${row.username}/reset-password`,
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (response.data.success) {
      ElMessage.success('密码重置成功');
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('重置密码失败:', error);
      ElMessage.error(error.response?.data?.message || '重置密码失败');
    }
  }
};

const deleteUser = async row => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 ${row.name}(${row.username}) 吗？此操作不可恢复！`,
      '删除用户',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'error',
      }
    );

    const token = localStorage.getItem('token');
    const response = await axios.delete(`/api/admin/users/${row.username}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data.success) {
      ElMessage.success('删除成功');
      loadUsers();
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除用户失败:', error);
      ElMessage.error(error.response?.data?.message || '删除用户失败');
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
.users-manage {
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

.filter-bar {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}
</style>
