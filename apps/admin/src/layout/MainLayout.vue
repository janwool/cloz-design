<template>
  <el-container class="layout-container">
    <el-aside width="220px" class="aside">
      <div class="logo">
        <span>Cloz Admin</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        class="el-menu-vertical"
        router
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/dashboard"><el-icon><Odometer /></el-icon><span>控制台</span></el-menu-item>
        
        <el-sub-menu index="content">
          <template #title><el-icon><Collection /></el-icon><span>内容管理</span></template>
          <el-menu-item index="/templates">模板管理</el-menu-item>
          <el-menu-item index="/model-projects">模型管理</el-menu-item>
          <el-menu-item index="/categories">分类管理</el-menu-item>
          <el-menu-item index="/materials">材质库</el-menu-item>
        </el-sub-menu>

        <el-menu-item index="/users"><el-icon><User /></el-icon><span>用户管理</span></el-menu-item>
        <el-menu-item index="/subscriptions"><el-icon><Money /></el-icon><span>订阅流水</span></el-menu-item>
        <el-menu-item index="/settings"><el-icon><Setting /></el-icon><span>系统配置</span></el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentRouteName }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-dropdown>
            <span class="user-info">
              超级管理员 <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const authStore = useAuthStore();

const activeMenu = computed(() => route.path);
const currentRouteName = computed(() => route.meta.title || 'Dashboard');

const handleLogout = () => {
  authStore.logout();
};
</script>

<style scoped>
.layout-container { height: 100vh; }
.aside { background-color: #304156; color: #fff; }
.logo { height: 60px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 18px; background-color: #2b2f3a; color: #fff; }
.el-menu-vertical { border-right: none; }
.header { background-color: #fff; border-bottom: 1px solid #e6e6e6; display: flex; align-items: center; justify-content: space-between; padding: 0 20px; }
.user-info { cursor: pointer; display: flex; align-items: center; gap: 5px; }
.main { background-color: #f0f2f5; padding: 20px; }
</style>
