<script setup>
import { computed, ref } from 'vue'
import AppLayout from './components/AppLayout.vue'
import DemoStateSwitcher from './components/DemoStateSwitcher.vue'
import OrderProgress from './components/OrderProgress.vue'
import OrderNotice from './components/OrderNotice.vue'
import OrderItems from './components/OrderItems.vue'
import OrderSummary from './components/OrderSummary.vue'
import InvoiceCard from './components/InvoiceCard.vue'
import PayerDetails from './components/PayerDetails.vue'
import order from './data/order.json'
import { newOrderItems } from './data/newOrderItems'
import { demoStates } from './data/demoStates'

const demoState = ref('pending')
const scenario = computed(() => demoStates.find((state) => state.id === demoState.value) ?? demoStates[1])
const items = computed(() => scenario.value.id === 'new' ? newOrderItems : order.items)
const matchedItems = computed(() => items.value.filter((item) => item.status === 'matched'))
const totalKopecks = computed(() => scenario.value.id === 'new' ? null : matchedItems.value.reduce((total, item) => total + (Number.isInteger(item.lineTotalKopecks) ? item.lineTotalKopecks : 0), 0))
const invoice = computed(() => scenario.value.id === 'pending' ? order.invoice : null)
</script>

<template>
  <AppLayout>
    <template #toolbar>
      <DemoStateSwitcher v-model="demoState" />
    </template>

    <h1 class="page-title">Заявка № {{ order.number }}</h1>

    <div class="order-status">
      <OrderProgress :state="scenario.id" />
      <OrderNotice :scenario="scenario" />
    </div>

    <div v-if="scenario.id !== 'complete'" class="order-content">
      <OrderSummary class="order-summary" :total-kopecks="totalKopecks" :item-count="matchedItems.length" :is-partial="scenario.id === 'pending'" />
      <InvoiceCard class="order-invoice" :invoice="invoice" :payment-status="order.paymentStatus" :item-count="matchedItems.length" :total-kopecks="totalKopecks" />
      <OrderItems class="order-products" :items="items" :is-selecting="scenario.id === 'pending'" />
      <PayerDetails class="order-payer" :payer="order.payer" />
    </div>
  </AppLayout>
</template>

<style scoped>
.order-content {
  display: grid;
  grid-template-columns: minmax(0, 2.1fr) minmax(280px, 1fr);
  grid-template-rows: min-content min-content 1fr;
  grid-template-areas:
    'items summary'
    'items invoice'
    'items payer';
  gap: 20px;
  margin-top: 24px;
  align-items: start;
}

.order-products {
  grid-area: items;
}

.order-summary {
  grid-area: summary;
}

.order-invoice {
  grid-area: invoice;
}

.order-payer {
  grid-area: payer;
}

@media (max-width: 1023px) {
  .order-content {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto;
    grid-template-areas:
      'summary'
      'invoice'
      'items'
      'payer';
  }
}

.order-status {
  display: grid;
  gap: 24px;
  margin-top: 24px;
}

.page-title {
  margin: 0;
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 700;
  letter-spacing: -0.035em;
  line-height: 1.25;
}
</style>
