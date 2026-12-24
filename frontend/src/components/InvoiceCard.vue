<script setup>
import OrderCard from './OrderCard.vue'
import { formatMoney } from '../utils/formatMoney'
import { formatPositions } from '../utils/formatPositions'

defineProps({ invoice: { type: Object, default: null }, unavailableReason: { type: String, default: null } })
</script>

<template>
  <OrderCard title="Счёт" title-id="invoice-title">
    <template #icon>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 2H5v20h14V7l-5-5Z" />
        <path d="M14 2v5h5M8 11h8M8 15h8M8 18h5" />
      </svg>
    </template>
    <div v-if="invoice" class="invoice-ready">
      <div class="invoice-heading">
        <p class="invoice-status">Счёт {{ invoice.number }}</p>
        <span v-if="invoice.paymentStatus === 'unpaid'" class="payment-badge">Не оплачен</span>
      </div>
      <p class="invoice-hint">На {{ formatPositions(invoice.itemCount, 'accusative') }}</p>
      <p class="invoice-amount">{{ formatMoney(invoice.totalKopecks) }}</p>
      <a class="download-link" :href="invoice.downloadUrl" :download="invoice.filename">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
        </svg>
        Скачать счёт · PDF
      </a>
      <p v-if="invoice.replacesNumber" class="replacement-note">Заменяет предыдущий неоплаченный счёт {{ invoice.replacesNumber }}.</p>
      <p v-if="invoice.isTraining" class="training-note">Учебный счёт. Не для оплаты.</p>
    </div>
    <div v-else class="invoice-placeholder">
      <svg class="document-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14 2H5v20h14V7l-5-5Z" />
        <path d="M14 2v5h5M8 11h8M8 15h8" />
      </svg>
      <div class="invoice-description">
        <p class="invoice-status">{{ unavailableReason ? 'Счёт для текущих товаров не сформирован' : 'Счёт ещё не сформирован' }}</p>
        <p class="invoice-hint">{{ unavailableReason ? 'Актуальный счёт появится после подготовки документа.' : 'Он появится после подготовки предложения.' }}</p>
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

.invoice-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}

.payment-badge {
  padding: 4px 8px;
  border-radius: 6px;
  background: #fff0c2;
  color: #805100;
  font-size: 11px;
  line-height: 1.3;
}

.invoice-amount {
  margin: 12px 0;
  font-size: 21px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.download-link {
  display: flex;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 7px;
  background: var(--color-primary);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  text-align: center;
  text-decoration: none;
}

.download-link svg {
  width: 20px;
  height: 20px;
  flex: 0 0 auto;
}

.download-link:hover {
  background: #234bcc;
}

.download-link:focus-visible {
  outline: 3px solid var(--color-text);
  outline-offset: 3px;
}

.replacement-note {
  margin: 12px 0 0;
  color: var(--color-muted);
  font-size: 12px;
  line-height: 1.5;
}

.training-note {
  margin: 10px 0 0;
  color: var(--color-muted);
  font-size: 11px;
  line-height: 1.5;
  text-align: center;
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
