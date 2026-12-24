<script setup>
import OrderCard from './OrderCard.vue'
</script>

<template>
  <OrderCard title="Стоимость заявки" title-id="order-summary-title">
    <template #icon>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
        <rect x="5" y="2.5" width="14" height="19" rx="2" />
        <path d="M8 6h8M8 10h1M12 10h1M16 10h.1M8 14h1M12 14h1M16 14h.1M8 18h1M12 18h1M16 18h.1" stroke-linecap="round" />
      </svg>
    </template>
    <div class="summary-placeholder">
      <p class="summary-value">Пока не определена</p>
      <p class="summary-description">Сообщим стоимость после подбора товаров.</p>
    </div>
  </OrderCard>
</template>

<style scoped>
.summary-placeholder {
  padding: 18px 12px;
  border-radius: 8px;
  background: #edf1f7;
  text-align: center;
}

.summary-value {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.025em;
}

.summary-description {
  margin: 8px 0 0;
  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.5;
}

@media (max-width: 767px) {
  .summary-placeholder {
    padding: 14px 12px;
  }

  .summary-value {
    font-size: 18px;
  }

  .summary-description {
    font-size: 12px;
  }
}
</style>
