<script setup>
import { computed } from 'vue'
import { formatPositions } from '../utils/formatPositions'

const props = defineProps({ order: { type: Object, required: true } })
const notice = computed(() => {
  const { state, summary, items, invoice } = props.order

  if (summary.totalCount === 0) {
    return { title: 'В заявке пока нет товаров.', text: 'После добавления позиций здесь появятся предложения и стоимость.' }
  }

  if (state === 'new') {
    return { title: 'Заявка получена. Начнём подбор товаров и уточним стоимость.', text: 'Сейчас от вас ничего не требуется.' }
  }

  if (state === 'pending') {
    const pendingNames = items.filter((item) => item.status === 'pending').map((item) => '«' + item.clientName + '»').join(', ')
    const title = 'Подобрали ' + summary.matchedCount + ' из ' + formatPositions(summary.totalCount, 'genitive')

    if (!summary.pendingCount) {
      return { title, text: 'Все товары подобраны. Уточняем итоговое предложение.' }
    }

    return { title, text: 'Уточняем предложение поставщика: ' + pendingNames + '. Можно ознакомиться с подобранными товарами' + (invoice ? ' и счётом' : '') + '. По оставшимся позициям продолжаем подбор.' }
  }

  return { title: summary.totalCount === 1 ? 'Позиция подобрана.' : 'Все позиции подобраны.', text: 'Проверьте товары, стоимость и сроки. ' + (invoice ? 'Счёт готов к скачиванию.' : 'Актуальный счёт ещё не сформирован.') }
})
</script>


<template>
  <section class="order-notice" :class="'notice-' + order.state" role="status" aria-atomic="true">
    <svg class="notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path v-if="order.state === 'complete'" d="m7.5 12 3 3 6-6" stroke-linecap="round" stroke-linejoin="round" />
      <path v-else d="M12 11v6M12 7v.5" stroke-linecap="round" />
    </svg>
    <div class="notice-content">
      <h2 class="notice-title">{{ notice.title }}</h2>
      <p class="notice-text">{{ notice.text }}</p>
    </div>
  </section>
</template>

<style scoped>
.order-notice {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 18px 20px;
  border: 1px solid #b9ccff;
  border-radius: 10px;
  background: #eaf0ff;
}

.notice-icon {
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  color: var(--color-primary);
}

.notice-content {
  min-width: 0;
}

.notice-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.45;
}

.notice-text {
  margin: 4px 0 0;
  font-size: 14px;
  line-height: 1.5;
}

.notice-pending {
  border-color: #ecd39b;
  background: #fff7e6;
}

.notice-pending .notice-icon {
  color: #99680a;
}

.notice-complete {
  border-color: #b6dfcb;
  background: #edf8f2;
}

.notice-complete .notice-icon {
  color: #18764d;
}

@media (max-width: 767px) {
  .order-notice {
    gap: 10px;
    padding: 12px;
    border-radius: 8px;
  }

  .notice-icon {
    width: 24px;
    height: 24px;
  }

  .notice-title {
    font-size: 13px;
  }

  .notice-text {
    font-size: 12px;
  }
}
</style>
