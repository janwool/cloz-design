<template>
  <div class="settings-page">
    <aside class="sidebar">
      <div class="sidebar-header">
        <router-link to="/" class="logo">
          <span class="logo-text">Cloz</span>
          <span class="logo-dot"></span>
        </router-link>
      </div>

      <nav class="sidebar-nav">
        <router-link to="/dashboard" class="nav-item">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7"/>
            <rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/>
            <rect x="3" y="14" width="7" height="7"/>
          </svg>
          Dashboard
        </router-link>
        <router-link to="/templates" class="nav-item">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="12 2 2 7 12 12 22 7 12 2"/>
            <polyline points="2 17 12 22 22 17"/>
            <polyline points="2 12 12 17 22 12"/>
          </svg>
          Templates
        </router-link>
        <router-link to="/settings" class="nav-item active">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
          Settings
        </router-link>
      </nav>
    </aside>

    <main class="main">
      <header class="topbar">
        <h1>Settings</h1>
      </header>

      <div class="content">
        <div class="settings-grid">
          <section class="settings-section">
            <h2>Profile</h2>
            <div class="form-group">
              <label>First Name</label>
              <input
                v-model="profileForm.firstName"
                type="text"
                placeholder="Your first name"
              />
            </div>
            <div class="form-group">
              <label>Last Name</label>
              <input
                v-model="profileForm.lastName"
                type="text"
                placeholder="Your last name"
              />
            </div>
            <div class="form-group">
              <label>Company (Optional)</label>
              <input
                v-model="profileForm.company"
                type="text"
                placeholder="Your company"
              />
            </div>
            <button class="btn-primary" @click="saveProfile" :disabled="saving">
              <span v-if="saving" class="spinner"></span>
              <span v-else>Save Changes</span>
            </button>
          </section>

          <section class="settings-section">
            <h2>Preferences</h2>
            <div class="form-group">
              <label>Language</label>
              <select v-model="preferencesForm.language">
                <option value="en">English</option>
                <option value="ja">日本語</option>
                <option value="ko">한국어</option>
              </select>
            </div>
            <div class="form-group">
              <label>Timezone</label>
              <select v-model="preferencesForm.timezone">
                <option value="UTC">UTC</option>
                <option value="America/New_York">Eastern Time</option>
                <option value="America/Los_Angeles">Pacific Time</option>
                <option value="Europe/London">London</option>
                <option value="Asia/Tokyo">Tokyo</option>
              </select>
            </div>
            <button class="btn-primary" @click="savePreferences" :disabled="savingPreferences">
              <span v-if="savingPreferences" class="spinner"></span>
              <span v-else>Save Preferences</span>
            </button>
          </section>

          <section class="settings-section danger">
            <h2>Account</h2>
            <p class="section-description">
              Permanently delete your account and all your data. This action cannot be undone.
            </p>
            <button class="btn-danger" @click="deleteAccount">
              Delete Account
            </button>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@stores';

const router = useRouter();
const authStore = useAuthStore();

const saving = ref(false);
const savingPreferences = ref(false);

const profileForm = ref({
  firstName: '',
  lastName: '',
  company: ''
});

const preferencesForm = ref({
  language: 'en',
  timezone: 'UTC'
});

onMounted(() => {
  if (authStore.user) {
    profileForm.value = {
      firstName: authStore.user.profile.firstName || '',
      lastName: authStore.user.profile.lastName || '',
      company: authStore.user.profile.company || ''
    };
    preferencesForm.value = {
      language: authStore.user.preferences?.language || 'en',
      timezone: authStore.user.preferences?.timezone || 'UTC'
    };
  }
});

const saveProfile = async () => {
  saving.value = true;
  try {
    await authStore.updateProfile(profileForm.value);
  } finally {
    saving.value = false;
  }
};

const savePreferences = async () => {
  savingPreferences.value = true;
  try {
    // TODO: Implement preferences update
    await new Promise(resolve => setTimeout(resolve, 500));
  } finally {
    savingPreferences.value = false;
  }
};

const deleteAccount = () => {
  if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
    // TODO: Implement account deletion
    authStore.logout();
    router.push('/');
  }
};
</script>

<style scoped>
.settings-page {
  display: flex;
  min-height: 100vh;
  background: var(--bg);
}

.sidebar {
  width: 240px;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  background: var(--surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  z-index: 100;
}

.sidebar-header {
  padding: 20px 20px 16px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 2px;
}

.logo-text {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 26px;
  color: var(--dark);
}

.logo-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
}

.sidebar-nav {
  flex: 1;
  padding: 12px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  transition: all 0.2s;
  margin-bottom: 4px;
}

.nav-item:hover,
.nav-item.active {
  background: var(--bg-warm);
  color: var(--text);
}

.nav-item.active {
  background: var(--accent-light);
  color: var(--accent);
}

.main {
  flex: 1;
  margin-left: 240px;
  min-height: 100vh;
}

.topbar {
  height: 64px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  padding: 0 32px;
  position: sticky;
  top: 0;
  z-index: 50;
}

.topbar h1 {
  font-size: 20px;
  font-weight: 600;
  color: var(--dark);
}

.content {
  padding: 32px;
  max-width: 800px;
}

.settings-grid {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.settings-section {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 24px;
}

.settings-section h2 {
  font-size: 18px;
  font-weight: 600;
  color: var(--dark);
  margin-bottom: 24px;
}

.settings-section.danger {
  border-color: #fecaca;
}

.settings-section.danger h2 {
  color: #dc2626;
}

.section-description {
  font-size: 14px;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 10px 12px;
  font-size: 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg);
  color: var(--text);
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background 0.15s;
}

.btn-primary:hover:not(:disabled) {
  background: var(--accent-hover);
}

.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-danger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all 0.15s;
}

.btn-danger:hover {
  background: #fecaca;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
  }

  .main {
    margin-left: 0;
  }
}
</style>
