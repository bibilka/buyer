<script setup>
import OrderCard from './OrderCard.vue'
import { formatMoney } from '../utils/formatMoney'
import { formatPositions } from '../utils/formatPositions'

defineProps({ summary: { type: Object, required: true } })
</script>

<template>
  <OrderCard :title="summary.totalKopecks === null ? 'Стоимость заявки' : (summary.isPartial ? 'Стоимость ' + formatPositions(summary.matchedCount, 'genitive') : 'Итого за ' + formatPositions(summary.matchedCount, 'accusative'))" title-id="order-summary-title">
    <template #icon>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
        <rect x="5" y="2.5" width="14" height="19" rx="2" />
        <path d="M8 6h8M8 10h1M12 10h1M16 10h.1M8 14h1M12 14h1M16 14h.1M8 18h1M12 18h1M16 18h.1" stroke-linecap="round" />
      </svg>
    </template>
    <div v-if="summary.totalKopecks === null" class="summary-placeholder">
      <p class="summary-value">Пока не определена</p>
      <p class="summary-description">Сообщим стоимость после подбора товаров.</p>
    </div>
    <div v-else class="summary-ready">
      <p class="summary-total">{{ formatMoney(summary.totalKopecks) }}</p>
      <p v-if="summary.isPartial" class="summary-warning">
        Предварительная стоимость заявки.
        <template v-if="summary.pendingCount === 1">Одна позиция ещё не оценена и в сумму не включена.</template>
        <template v-else>Неоценённых позиций: {{ summary.pendingCount }}. Их стоимость в сумму не включена.</template>
      </p>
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

.summary-total {
  margin: 0;
  font-size: clamp(24px, 2.5vw, 32px);
  font-weight: 700;
  letter-spacing: -0.035em;
  line-height: 1.25;
  font-variant-numeric: tabular-nums;
}

.summary-warning {
  margin: 12px 0 0;
  padding: 12px;
  border-radius: 8px;
  background: #fff3d6;
  color: #805100;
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
