<script setup>
defineProps({ items: { type: Array, required: true } })
</script>

<template>
  <section class="order-items" aria-labelledby="order-items-title">
    <header class="items-header">
      <h2 id="order-items-title">Товары из вашей заявки</h2>
      <span class="items-count">Подобрано 0 из {{ items.length }}</span>
    </header>

    <table class="items-table">
      <caption class="visually-hidden">Исходные позиции заявки. Все товары ожидают подбора; цены и сроки пока неизвестны.</caption>
      <colgroup>
        <col class="product-column" />
        <col class="quantity-column" />
        <col class="price-column" />
        <col class="total-column" />
        <col class="shipping-column" />
      </colgroup>
      <thead>
        <tr>
          <th scope="col">Ваш запрос / Предложение поставщика</th>
          <th scope="col">Кол-во</th>
          <th scope="col">Цена</th>
          <th scope="col">Сумма</th>
          <th scope="col">Отгрузка</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in items" :key="item.id">
          <th scope="row">
            <div class="product">
              <span class="item-number" aria-hidden="true">{{ index + 1 }}</span>
              <div class="product-description">
                <span class="product-name">{{ item.clientName }}</span>
                <span class="pending-badge">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                    <circle cx="8" cy="8" r="5.5" />
                    <path d="M8 4.5V8l2 1.5" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  Ожидает подбора
                </span>
              </div>
            </div>
          </th>
          <td class="quantity">{{ item.quantity }} {{ item.unit }}</td>
          <td><span aria-label="Цена пока неизвестна">—</span></td>
          <td><span aria-label="Сумма пока неизвестна">—</span></td>
          <td><span aria-label="Срок отгрузки пока неизвестен">—</span></td>
        </tr>
      </tbody>
    </table>

    <ol class="items-cards">
      <li v-for="(item, index) in items" :key="item.id" class="item-card">
        <div class="card-heading">
          <span class="item-number" aria-hidden="true">{{ index + 1 }}</span>
          <div class="product-description">
            <h3 class="product-name">{{ item.clientName }}</h3>
            <span class="pending-badge">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <circle cx="8" cy="8" r="5.5" />
                <path d="M8 4.5V8l2 1.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              Ожидает подбора
            </span>
          </div>
          <span class="quantity">{{ item.quantity }} {{ item.unit }}</span>
        </div>
        <dl class="card-values">
          <div>
            <dt>Цена за 1 {{ item.unit }}</dt>
            <dd aria-label="Пока неизвестна">—</dd>
          </div>
          <div>
            <dt>Сумма</dt>
            <dd aria-label="Пока неизвестна">—</dd>
          </div>
          <div>
            <dt>Отгрузка</dt>
            <dd aria-label="Срок пока неизвестен">—</dd>
          </div>
        </dl>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.order-items {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-surface);
}

.items-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 18px;
}

.items-header h2 {
  margin: 0;
  font-size: 21px;
  line-height: 1.3;
  letter-spacing: -0.025em;
}

.items-count {
  flex: 0 0 auto;
  padding: 5px 10px;
  border-radius: 12px;
  background: #e9eef5;
  font-size: 12px;
  line-height: 1.3;
  white-space: nowrap;
}

.items-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 13px;
}

.product-column {
  width: 52%;
}

.quantity-column {
  width: 12%;
}

.price-column,
.total-column {
  width: 10%;
}

.shipping-column {
  width: 16%;
}

.items-table thead {
  background: #edf1f7;
}

.items-table th,
.items-table td {
  padding: 12px 8px;
  border-top: 1px solid var(--color-border);
  line-height: 1.45;
}

.items-table thead th {
  padding-block: 9px;
  font-size: 12px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.items-table th:first-child {
  padding-left: 18px;
  text-align: left;
}

.items-table td:nth-child(2),
.items-table thead th:nth-child(2) {
  text-align: right;
}

.items-table td:nth-child(n + 3),
.items-table thead th:nth-child(n + 3) {
  text-align: center;
}

.items-table th:last-child,
.items-table td:last-child {
  padding-inline: 18px;
}

.items-table tbody th {
  font-weight: 400;
}

.product,
.card-heading {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.item-number {
  display: grid;
  min-width: 27px;
  height: 27px;
  flex: 0 0 auto;
  place-items: center;
  padding-inline: 4px;
  border-radius: 6px;
  background: #edf1f7;
  font-size: 13px;
  font-weight: 600;
}

.product-description {
  min-width: 0;
}

.product-name {
  display: block;
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.pending-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  margin-top: 4px;
  padding: 3px 7px;
  border-radius: 5px;
  background: #fff0c2;
  color: #805100;
  font-size: 11px;
  font-weight: 400;
  line-height: 1.3;
}

.pending-badge svg {
  width: 14px;
  height: 14px;
  flex: 0 0 auto;
}

.quantity {
  white-space: nowrap;
}

.items-cards {
  display: none;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (max-width: 767px) {
  .order-items {
    overflow: visible;
    border: 0;
    border-radius: 0;
    background: transparent;
  }

  .items-header {
    gap: 8px;
    padding: 0 0 12px;
  }

  .items-header h2 {
    font-size: 16px;
  }

  .items-count {
    padding: 4px 8px;
    font-size: 11px;
  }

  .items-table {
    display: none;
  }

  .items-cards {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .item-card {
    min-width: 0;
    padding: 12px;
    border: 1px solid var(--color-border);
    border-radius: 9px;
    background: var(--color-surface);
  }

  .card-heading {
    gap: 8px;
  }

  .card-heading .product-description {
    flex: 1;
  }

  .card-heading .quantity {
    padding-top: 3px;
    font-size: 12px;
  }

  .product-name {
    font-size: 12px;
  }

  .item-number {
    min-width: 24px;
    height: 24px;
    font-size: 12px;
  }

  .pending-badge {
    gap: 4px;
    padding: 3px 5px;
    font-size: 10px;
  }

  .card-values {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 12px 0 0;
    padding-top: 10px;
    border-top: 1px solid var(--color-border);
    font-size: 11px;
    line-height: 1.4;
  }

  .card-values dt {
    color: var(--color-muted);
  }

  .card-values dd {
    margin: 4px 0 0;
    font-size: 13px;
  }
}
</style>
