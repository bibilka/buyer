<script setup>
import { watch } from 'vue'

const props = defineProps({ active: { type: Boolean, required: true }, isRefreshing: { type: Boolean, default: false } })

watch(() => props.active, (active, previous, onCleanup) => {
  if (!active) return

  const previousOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'

  onCleanup(() => {
    document.body.style.overflow = previousOverflow
  })
}, { immediate: true, flush: 'sync' })
</script>

<template>
  <Teleport to="body">
    <Transition name="page-loader">
      <div v-if="active" class="loading-overlay" role="status" aria-live="polite" aria-atomic="true">
        <div class="loading-card">
          <span class="loading-spinner" aria-hidden="true"></span>
          <p class="loading-title">{{ isRefreshing ? 'Обновляем заявку' : 'Загружаем заявку' }}</p>
          <p class="loading-description">Получаем актуальные данные</p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.loading-overlay {
  position: fixed;
  z-index: 1000;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgb(245 247 250 / 74%);
  backdrop-filter: blur(4px);
}

.loading-card {
  display: flex;
  width: min(100%, 300px);
  flex-direction: column;
  align-items: center;
  padding: 30px 24px;
  border: 1px solid rgb(228 233 240 / 90%);
  border-radius: 18px;
  background: rgb(255 255 255 / 96%);
  box-shadow: 0 16px 56px rgb(24 40 59 / 10%);
  text-align: center;
}

.loading-spinner {
  width: 44px;
  height: 44px;
  border: 3px solid #dfe7ff;
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: loader-spin 800ms linear infinite;
}

.loading-title {
  margin: 18px 0 0;
  color: var(--color-text);
  font-size: 17px;
  font-weight: 700;
  line-height: 1.4;
}

.loading-description {
  margin: 6px 0 0;
  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.5;
}

.page-loader-enter-active,
.page-loader-leave-active {
  transition: opacity 180ms ease;
}

.page-loader-enter-active .loading-card,
.page-loader-leave-active .loading-card {
  transition: transform 180ms ease;
}

.page-loader-enter-from,
.page-loader-leave-to {
  opacity: 0;
}

.page-loader-enter-from .loading-card,
.page-loader-leave-to .loading-card {
  transform: translateY(6px) scale(0.98);
}

@keyframes loader-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .loading-spinner {
    animation: none;
  }

  .page-loader-enter-active,
  .page-loader-leave-active,
  .page-loader-enter-active .loading-card,
  .page-loader-leave-active .loading-card {
    transition: none;
  }

  .page-loader-enter-from .loading-card,
  .page-loader-leave-to .loading-card {
    transform: none;
  }
}
</style>
