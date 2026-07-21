<template>
  <div class="settings-container">
    <div class="page-header">
      <el-icon :size="24" color="#409eff">
        <Setting />
      </el-icon>
      <h2 class="page-title">系统设置</h2>
    </div>

    <el-card shadow="hover">
      <el-tabs v-model="activeTab" tab-position="left" class="settings-tabs">
        <!-- Tab 1: 系统配置 -->
        <el-tab-pane label="系统配置" name="system">
          <el-form
            ref="systemFormRef"
            :model="systemForm"
            :rules="systemRules"
            label-width="100px"
            class="settings-form"
            v-loading="systemLoading"
          >
            <el-form-item label="站点名称" prop="siteName">
              <el-input v-model="systemForm.siteName" placeholder="请输入站点名称" />
            </el-form-item>
            <el-form-item label="站点标题" prop="siteTitle">
              <el-input v-model="systemForm.siteTitle" placeholder="请输入站点标题" />
            </el-form-item>
            <el-form-item label="Logo 地址">
              <el-input v-model="systemForm.logoUrl" placeholder="请输入 Logo 图片地址">
                <template #append>
                  <el-button @click="previewLogo">预览</el-button>
                </template>
              </el-input>
            </el-form-item>
            <el-form-item label="Favicon">
              <el-input v-model="systemForm.faviconUrl" placeholder="请输入 Favicon 地址" />
            </el-form-item>
            <el-form-item label="站点描述">
              <el-input
                v-model="systemForm.description"
                type="textarea"
                :rows="3"
                placeholder="请输入站点描述"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="saving" @click="saveSystemConfig">保存配置</el-button>
              <el-button @click="resetSystemForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- Tab 2: 个人信息 -->
        <el-tab-pane label="个人信息" name="profile">
          <div class="profile-layout" v-loading="profileLoading">
            <div class="avatar-section">
              <el-avatar :size="100" :src="profileForm.avatar || defaultAvatar" />
              <el-upload
                class="avatar-uploader"
                action="/api/file/upload"
                :show-file-list="false"
                :on-success="handleAvatarSuccess"
                accept="image/*"
              >
                <el-button size="small" type="primary" plain>更换头像</el-button>
              </el-upload>
            </div>
            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-width="100px"
              class="settings-form"
            >
              <el-form-item label="用户名">
                <el-input v-model="profileForm.username" disabled />
              </el-form-item>
              <el-form-item label="昵称" prop="nickname">
                <el-input v-model="profileForm.nickname" placeholder="请输入昵称" />
              </el-form-item>
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
              </el-form-item>
              <el-form-item label="手机号" prop="phone">
                <el-input v-model="profileForm.phone" placeholder="请输入手机号" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="saving" @click="saveProfile">保存修改</el-button>
                <el-button @click="fetchProfile">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <!-- Tab 3: 修改密码 -->
        <el-tab-pane label="修改密码" name="password">
          <el-form
            ref="passwordFormRef"
            :model="passwordForm"
            :rules="passwordRules"
            label-width="120px"
            class="settings-form password-form"
          >
            <el-form-item label="当前密码" prop="oldPassword">
              <el-input
                v-model="passwordForm.oldPassword"
                type="password"
                show-password
                placeholder="请输入当前密码"
              />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input
                v-model="passwordForm.newPassword"
                type="password"
                show-password
                placeholder="请输入新密码"
              />
            </el-form-item>
            <el-form-item label="确认新密码" prop="confirmPassword">
              <el-input
                v-model="passwordForm.confirmPassword"
                type="password"
                show-password
                placeholder="请再次输入新密码"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="saving" @click="changePassword">确认修改</el-button>
              <el-button @click="resetPasswordForm">重置</el-button>
            </el-form-item>
          </el-form>

          <el-alert
            title="密码安全提示"
            type="info"
            :closable="false"
            class="password-tips"
          >
            <ul>
              <li>密码长度至少 6 位</li>
              <li>建议包含字母、数字、特殊字符</li>
              <li>不要使用过于简单的密码（如 123456）</li>
            </ul>
          </el-alert>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- Logo 预览弹窗 -->
    <el-dialog title="Logo 预览" v-model="logoPreviewVisible" width="400px">
      <div class="logo-preview">
        <img v-if="systemForm.logoUrl" :src="systemForm.logoUrl" alt="Logo" />
        <el-empty v-else description="暂无 Logo" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Setting } from '@element-plus/icons-vue'
import request from '@/utils/request'
import type { SystemConfig, UserProfile, ChangePasswordForm } from '@/types/settings'

const activeTab = ref('system')
const saving = ref(false)
const systemLoading = ref(false)
const profileLoading = ref(false)
const logoPreviewVisible = ref(false)

const systemFormRef = ref<FormInstance>()
const profileFormRef = ref<FormInstance>()
const passwordFormRef = ref<FormInstance>()

const defaultAvatar = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'

const systemForm = reactive<SystemConfig>({
  siteName: '',
  siteTitle: '',
  logoUrl: '',
  faviconUrl: '',
  description: '',
})

const profileForm = reactive<UserProfile>({
  username: '',
  nickname: '',
  email: '',
  phone: '',
  avatar: '',
})

const passwordForm = reactive<ChangePasswordForm>({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const systemRules: FormRules = {
  siteName: [{ required: true, message: '请输入站点名称', trigger: 'blur' }],
  siteTitle: [{ required: true, message: '请输入站点标题', trigger: 'blur' }],
}

const profileRules: FormRules = {
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' },
  ],
}

const validateConfirmPassword = (_rule: any, value: string, callback: any) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules: FormRules = {
  oldPassword: [{ required: true, message: '请输入当前密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少 6 位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
}

async function fetchSystemConfig() {
  systemLoading.value = true
  try {
    const res = await request.get('/settings/system')
    Object.assign(systemForm, res.data)
  } catch (error) {
    console.error(error)
  } finally {
    systemLoading.value = false
  }
}

async function fetchProfile() {
  profileLoading.value = true
  try {
    const res = await request.get('/settings/profile')
    Object.assign(profileForm, res.data)
  } catch (error) {
    console.error(error)
  } finally {
    profileLoading.value = false
  }
}

async function saveSystemConfig() {
  if (!systemFormRef.value) return
  await systemFormRef.value.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    try {
      await request.post('/settings/save', systemForm)
      ElMessage.success('配置保存成功')
    } catch (error) {
      console.error(error)
    } finally {
      saving.value = false
    }
  })
}

async function saveProfile() {
  if (!profileFormRef.value) return
  await profileFormRef.value.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    try {
      await request.post('/settings/update-profile', {
        nickname: profileForm.nickname,
        email: profileForm.email,
        phone: profileForm.phone,
      })
      ElMessage.success('个人信息保存成功')
    } catch (error) {
      console.error(error)
    } finally {
      saving.value = false
    }
  })
}

async function changePassword() {
  if (!passwordFormRef.value) return
  await passwordFormRef.value.validate(async (valid) => {
    if (!valid) return
    saving.value = true
    try {
      await request.post('/settings/change-password', {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      })
      ElMessage.success('密码修改成功')
      resetPasswordForm()
    } catch (error) {
      console.error(error)
    } finally {
      saving.value = false
    }
  })
}

function resetSystemForm() {
  fetchSystemConfig()
}

function resetPasswordForm() {
  Object.assign(passwordForm, {
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  passwordFormRef.value?.clearValidate()
}

function handleAvatarSuccess(response: any) {
  if (response.code === 200) {
    profileForm.avatar = response.data?.url || defaultAvatar
    ElMessage.success('头像上传成功')
  }
}

function previewLogo() {
  if (!systemForm.logoUrl) {
    ElMessage.warning('请先输入 Logo 地址')
    return
  }
  logoPreviewVisible.value = true
}

onMounted(() => {
  fetchSystemConfig()
  fetchProfile()
})
</script>

<style scoped lang="scss">
.settings-container {
  padding: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;

  .page-title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #303133;
  }
}

.settings-tabs {
  min-height: 500px;

  :deep(.el-tabs__content) {
    padding: 20px 40px;
  }
}

.settings-form {
  max-width: 600px;
}

.profile-layout {
  display: flex;
  gap: 40px;
  align-items: flex-start;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  min-width: 120px;

  .avatar-uploader {
    text-align: center;
  }
}

.password-form {
  max-width: 500px;
}

.password-tips {
  margin-top: 20px;
  max-width: 500px;

  ul {
    margin: 8px 0 0 0;
    padding-left: 20px;

    li {
      line-height: 1.8;
    }
  }
}

.logo-preview {
  display: flex;
  justify-content: center;
  padding: 20px;

  img {
    max-width: 100%;
    max-height: 200px;
  }
}
</style>
