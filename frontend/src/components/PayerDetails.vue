<script setup>
import OrderCard from './OrderCard.vue'

defineProps({ payer: { type: Object, required: true } })
</script>

<template>
  <OrderCard title="Реквизиты плательщика" title-id="payer-details-title">
    <template #icon>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
        <circle cx="12" cy="6.5" r="4" />
        <path d="M3.5 21v-2a8.5 8.5 0 0 1 17 0v2h-17Z" stroke-linejoin="round" />
      </svg>
    </template>
    <dl class="payer-details">
      <div><dt>Организация</dt><dd>{{ payer.name }}</dd></div>
      <div><dt>ИНН</dt><dd>{{ payer.inn }}</dd></div>
      <div><dt>КПП</dt><dd>{{ payer.kpp }}</dd></div>
      <div><dt>Адрес</dt><dd>{{ payer.address }}</dd></div>
      <div><dt>E-mail</dt><dd>{{ payer.email }}</dd></div>
    </dl>
  </OrderCard>
</template>

<style scoped>
.payer-details {
  display: grid;
  gap: 10px;
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
}

.payer-details > div {
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr);
  align-items: baseline;
  gap: 10px;
}

.payer-details dt {
  color: var(--color-muted);
}

.payer-details dd {
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
}

@media (max-width: 767px) {
  .payer-details {
    gap: 8px;
    font-size: 12px;
  }
}
</style>
