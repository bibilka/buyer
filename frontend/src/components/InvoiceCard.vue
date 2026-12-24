<script setup>
import OrderCard from './OrderCard.vue'
</script>

<template>
  <OrderCard title="Счёт" title-id="invoice-title">
    <template #icon>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 2H5v20h14V7l-5-5Z" />
        <path d="M14 2v5h5M8 11h8M8 15h8M8 18h5" />
      </svg>
    </template>
    <div class="invoice-placeholder">
      <svg class="document-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14 2H5v20h14V7l-5-5Z" />
        <path d="M14 2v5h5M8 11h8M8 15h8" />
      </svg>
      <div class="invoice-description">
        <p class="invoice-status">Счёт ещё не сформирован</p>
        <p class="invoice-hint">Он появится после подготовки предложения.</p>
      </div>
    </div>
  </OrderCard>
</template>

<style scoped>
.invoice-placeholder {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 12px;
  border-radius: 8px;
  background: #edf1f7;
}

.document-icon {
  width: 34px;
  height: 40px;
  flex: 0 0 auto;
  color: #78869d;
}

.invoice-description {
  min-width: 0;
}

.invoice-status {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.4;
}

.invoice-hint {
  margin: 5px 0 0;
  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.5;
}

@media (max-width: 767px) {
  .invoice-placeholder {
    padding: 14px 12px;
  }

  .invoice-status {
    font-size: 13px;
  }

  .invoice-hint {
    font-size: 12px;
  }
}
</style>
