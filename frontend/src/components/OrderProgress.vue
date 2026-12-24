<script setup>
import { computed } from 'vue'
import { demoStates } from '../config/demoStates'

const props = defineProps({ state: { type: String, required: true } })
const currentIndex = computed(() => demoStates.findIndex((step) => step.id === props.state))
</script>

<template>
  <ol class="order-progress" aria-label="Этапы обработки заявки">
    <li v-for="(step, index) in demoStates" :key="step.id" class="progress-step" :class="{ 'is-current': index === currentIndex, 'is-completed': index < currentIndex || state === 'complete' }" :aria-current="index === currentIndex ? 'step' : undefined">
      <span class="step-number" aria-hidden="true">
        <svg v-if="index < currentIndex || state === 'complete'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="m5 12 4 4L19 6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <template v-else>{{ index + 1 }}</template>
      </span>
      <span class="step-label">{{ step.label }}</span>
      <span v-if="index < currentIndex || state === 'complete'" class="visually-hidden"> — завершён</span>
    </li>
  </ol>
</template>

<style scoped>
.order-progress {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}

.progress-step {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: var(--color-muted);
  text-align: center;
}

.progress-step:not(:last-child)::after {
  position: absolute;
  top: 16px;
  left: 50%;
  width: 100%;
  height: 2px;
  background: #bac5d5;
  content: '';
}

.progress-step.is-completed::after {
  background: #289767;
}

.step-number {
  position: relative;
  z-index: 1;
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 auto;
  place-items: center;
  border: 2px solid #aebbd0;
  border-radius: 50%;
  background: var(--color-surface);
  font-size: 15px;
  font-weight: 700;
}

.step-number svg {
  width: 20px;
  height: 20px;
}

.step-label {
  padding-inline: 8px;
  font-size: 15px;
  line-height: 1.4;
}

.is-current {
  color: var(--color-primary);
  font-weight: 600;
}

.is-current .step-number {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: #fff;
}

.is-completed .step-number {
  border-color: #289767;
  background: #289767;
  color: #fff;
}

.is-current.is-completed {
  color: #18764d;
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
  .progress-step {
    gap: 8px;
  }

  .step-number {
    width: 26px;
    height: 26px;
    font-size: 12px;
  }

  .step-number svg {
    width: 16px;
    height: 16px;
  }

  .progress-step:not(:last-child)::after {
    top: 12px;
  }

  .step-label {
    padding-inline: 4px;
    font-size: 11px;
  }
}
</style>
