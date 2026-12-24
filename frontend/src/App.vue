<script setup>
import { computed, ref } from 'vue'
import AppLayout from './components/AppLayout.vue'
import PageLoader from './components/PageLoader.vue'
import DemoStateSwitcher from './components/DemoStateSwitcher.vue'
import OrderProgress from './components/OrderProgress.vue'
import OrderNotice from './components/OrderNotice.vue'
import OrderItems from './components/OrderItems.vue'
import OrderSummary from './components/OrderSummary.vue'
import InvoiceCard from './components/InvoiceCard.vue'
import PayerDetails from './components/PayerDetails.vue'
import { useOrder } from './composables/useOrder'

const demoState = ref('pending')
// Номер определяет открываемую учебную заявку; её содержимое загружается из API.
const { order, isLoading, error, reload } = useOrder('853933', demoState)
const hasDemoOffers = computed(() => !error.value && (order.value?.items.some((item) => item.isDemo) ?? false))
</script>

<template>
  <AppLayout :buyer-name="order?.payer.name" :inert="isLoading" :aria-busy="isLoading">
    <template #toolbar>
      <DemoStateSwitcher v-model="demoState" />
      <p v-if="hasDemoOffers" class="demo-disclaimer">Предложения с пометкой «Демо-данные» добавлены для демонстрации. <template v-if="order.invoice?.replacesNumber">Новый счёт также демонстрационный.</template></p>
    </template>

    <h1 class="page-title">{{ order ? 'Заявка № ' + order.number : 'Заявка' }}</h1>

    <Transition name="order-view" mode="out-in">
      <section v-if="error && !isLoading" key="error" class="request-status request-error" role="alert" aria-labelledby="request-error-title">
        <h2 id="request-error-title">Не удалось загрузить заявку</h2>
        <p>{{ error }}</p>
        <button type="button" class="retry-button" @click="reload">Повторить</button>
      </section>

      <div v-else-if="order" :key="order.state" class="order-view">
        <div class="order-status">
          <OrderProgress :state="order.state" />
          <OrderNotice :order="order" />
        </div>

        <div class="order-content">
          <OrderSummary class="order-summary" :summary="order.summary" />
          <InvoiceCard class="order-invoice" :invoice="order.invoice" :unavailable-reason="order.invoiceUnavailableReason" />
          <OrderItems class="order-products" :items="order.items" :summary="order.summary" :show-offers="order.state !== 'new'" />
          <PayerDetails class="order-payer" :payer="order.payer" />
        </div>
      </div>
    </Transition>
  </AppLayout>

  <PageLoader :active="isLoading" :is-refreshing="order !== null" />
</template>

<style scoped>
.request-status {
  margin-top: 24px;
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-surface);
  color: var(--color-muted);
  font-size: 15px;
  line-height: 1.5;
}

.request-error {
  border-color: #e8bec0;
  background: #fff5f5;
  color: var(--color-text);
}

.request-error h2 {
  margin: 0;
  font-size: 18px;
}

.request-error p {
  margin: 10px 0 16px;
}

.retry-button {
  min-height: 44px;
  padding: 10px 18px;
  border: 0;
  border-radius: 7px;
  background: var(--color-primary);
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.retry-button:hover {
  background: #234bcc;
}

.retry-button:focus-visible {
  outline: 3px solid var(--color-text);
  outline-offset: 3px;
}

.demo-disclaimer {
  margin: 14px 0 0;
  padding: 10px 14px;
  border-radius: 8px;
  background: #eaf0ff;
  color: #284da5;
  font-size: 13px;
  line-height: 1.5;
}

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

.order-view-enter-active {
  transition: opacity 220ms ease, transform 220ms ease;
}

.order-view-leave-active {
  transition: opacity 120ms ease;
}

.order-view-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.order-view-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .order-view-enter-active,
  .order-view-leave-active {
    transition: none;
  }

  .order-view-enter-from {
    transform: none;
  }
}
</style>
