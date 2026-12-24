<script setup>
defineProps({ title: { type: String, required: true }, titleId: { type: String, required: true } })
</script>

<template>
  <section class="order-card" :aria-labelledby="titleId">
    <header class="card-header">
      <span class="card-icon" aria-hidden="true"><slot name="icon" /></span>
      <h2 :id="titleId">{{ title }}</h2>
    </header>
    <slot />
  </section>
</template>

<style scoped>
.order-card {
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-surface);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 14px;
}

.card-header h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.35;
}

.card-icon {
  display: flex;
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
  color: var(--color-muted);
}

.card-icon :deep(svg) {
  width: 100%;
  height: 100%;
}

@media (max-width: 767px) {
  .order-card {
    padding: 12px;
    border-radius: 9px;
  }

  .card-header {
    gap: 7px;
    margin-bottom: 10px;
  }

  .card-header h2 {
    font-size: 15px;
  }

  .card-icon {
    width: 19px;
    height: 19px;
  }
}
</style>
