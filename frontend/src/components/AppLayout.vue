<script setup>
defineProps({ buyerName: { type: String, default: null } })
</script>

<template>
  <div class="app-layout">
    <header class="app-header">
      <div class="container header-content">
        <div class="brand" aria-label="СНАБ — Кабинет покупателя">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M5 5h14v14H5z" fill="currentColor" />
              <path d="M9 5v5l3-2 3 2V5M10 19v-4h4v4" stroke="var(--color-primary)" stroke-width="1.5" />
            </svg>
          </span>
          <span class="brand-name">СНАБ</span>
          <span class="brand-divider" aria-hidden="true">/</span>
          <span class="brand-description">Кабинет покупателя</span>
        </div>

        <div v-if="buyerName" class="buyer">
          <svg class="buyer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <path d="M4 21V3h12v18M16 9h4v12M2 21h20M8 7h4M8 11h4M8 15h4M9 21v-3h2v3" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>{{ buyerName }}</span>
        </div>
      </div>
    </header>

    <main class="container page-content">
      <div class="page-toolbar">
        <slot name="toolbar" />
      </div>
      <slot />
    </main>

    <footer class="app-footer">
      <div class="container">
        Учебный прототип. Реквизиты и счета не предназначены для реальных платежей.
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  min-height: 100dvh;
  flex-direction: column;
}

.app-header {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.header-content {
  display: flex;
  min-height: 76px;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}

.brand-mark {
  display: grid;
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  place-items: center;
  color: #fff;
  background: var(--color-primary);
  border-radius: 6px;
}

.brand-mark svg {
  width: 24px;
  height: 24px;
}

.brand-name {
  font-size: 25px;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.brand-divider {
  color: var(--color-muted);
  font-size: 21px;
}

.brand-description,
.buyer {
  font-size: 14px;
  font-weight: 600;
}

.buyer {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.buyer span {
  overflow-wrap: anywhere;
}

.buyer-icon {
  width: 23px;
  height: 23px;
  flex: 0 0 auto;
  color: var(--color-muted);
}

.page-content {
  flex: 1;
  padding-top: 24px;
  padding-bottom: 40px;
}

.page-toolbar {
  margin-bottom: 30px;
}

.app-footer {
  padding: 18px 0;
  background: #edf1f7;
  color: var(--color-muted);
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
}

@media (max-width: 767px) {
  .header-content {
    min-height: auto;
    flex-direction: column;
    align-items: stretch;
    gap: 0;
  }

  .brand {
    min-height: 60px;
    gap: 8px;
  }

  .brand-name {
    font-size: 23px;
  }

  .brand-description {
    font-size: 12px;
  }

  .buyer {
    min-height: 44px;
    padding: 10px 0;
    border-top: 1px solid var(--color-border);
    font-size: 12px;
  }

  .buyer-icon {
    width: 20px;
    height: 20px;
  }

  .page-content {
    padding-top: 18px;
    padding-bottom: 28px;
  }

  .page-toolbar {
    margin-bottom: 24px;
  }
}
</style>
