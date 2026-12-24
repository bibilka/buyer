<script setup>
const message = 'Hello World'
</script>

<template>
  <main class="page">
    <h1>{{ message }}</h1>
    <p>Окружение кабинета покупателя готово.</p>
  </main>
</template>

<style scoped>
.page {
  padding: 48px 24px;
  color: #172033;
  font-family: Arial, sans-serif;
  text-align: center;
}

h1 {
  margin: 0 0 16px;
  font-size: 40px;
}

p {
  margin: 0;
  line-height: 1.5;
}
</style>
