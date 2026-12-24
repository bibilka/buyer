<script setup>
import { demoStates } from '../config/demoStates'

const model = defineModel({ type: String, required: true })
</script>

<template>
  <div class="demo-switcher">
    <span id="demo-state-label" class="demo-label">Демо-состояние:</span>
    <div class="demo-options" role="group" aria-labelledby="demo-state-label">
      <button v-for="state in demoStates" :key="state.id" type="button" class="demo-option" :aria-pressed="model === state.id" @click="model = state.id">
        {{ state.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.demo-switcher {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.demo-label {
  flex: 0 0 auto;
  font-size: 13px;
  font-weight: 600;
}

.demo-options {
  display: grid;
  width: min(100%, 560px);
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: 3px;
  background: #edf1f7;
  border: 1px solid var(--color-border);
  border-radius: 9px;
}

.demo-option {
  position: relative;
  min-width: 0;
  min-height: 38px;
  padding: 8px 12px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-size: 13px;
  line-height: 1.35;
  cursor: pointer;
}

.demo-option + .demo-option::before {
  position: absolute;
  top: 8px;
  bottom: 8px;
  left: -2px;
  width: 1px;
  background: #cdd6e3;
  content: '';
}

.demo-option:hover {
  background: #e2e8f2;
}

.demo-option[aria-pressed='true'] {
  background: var(--color-primary);
  color: #fff;
  font-weight: 600;
  box-shadow: 0 1px 3px rgb(22 48 110 / 18%);
}

.demo-option[aria-pressed='true']::before,
.demo-option[aria-pressed='true'] + .demo-option::before {
  opacity: 0;
}

.demo-option:focus-visible {
  z-index: 1;
  outline: 3px solid #18283b;
  outline-offset: 3px;
}

@media (max-width: 767px) {
  .demo-switcher {
    align-items: stretch;
    flex-direction: column;
    gap: 8px;
  }

  .demo-label {
    font-size: 12px;
  }

  .demo-options {
    width: 100%;
  }

  .demo-option {
    min-height: 44px;
    padding: 7px 5px;
    font-size: 11px;
  }
}
</style>
