<template>
  <div class="not-found">
    <div class="content">
      <h1>404</h1>
      <p>Page not found</p>
      <router-link to="/" class="btn-primary">
        Go Home
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
}

.content {
  text-align: center;
}

h1 {
  font-family: var(--font-display);
  font-size: 120px;
  font-weight: 700;
  color: var(--dark);
  line-height: 1;
  margin-bottom: 16px;
}

p {
  font-size: 20px;
  color: var(--text-secondary);
  margin-bottom: 32px;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  padding: 14px 28px;
  font-size: 15px;
  font-weight: 500;
  background: var(--accent);
  color: #fff;
  border-radius: var(--radius-sm);
  transition: background 0.2s;
}

.btn-primary:hover {
  background: var(--accent-hover);
}
</style>
