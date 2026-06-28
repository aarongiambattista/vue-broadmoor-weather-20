<script setup>
/**
 * SegmentedControl — the pill toggle used for range / theme / lightning window.
 * Active button fills with --accent; inactive is transparent --muted. Options are
 * { key, label } and the selected key is a v-model.
 */
defineProps({
  options: { type: Array, required: true },
  modelValue: { type: [String, Number], required: true },
})
defineEmits(['update:modelValue'])
</script>

<template>
  <div class="seg" role="tablist">
    <button
      v-for="o in options"
      :key="o.key"
      class="seg-btn"
      :class="{ active: modelValue === o.key }"
      role="tab"
      :aria-selected="modelValue === o.key"
      @click="$emit('update:modelValue', o.key)"
    >
      {{ o.label }}
    </button>
  </div>
</template>

<style scoped>
.seg {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  background: var(--surface2);
  border: 1px solid var(--border);
  border-radius: 11px;
}
.seg-btn {
  padding: 7px 14px;
  border: none;
  border-radius: 9px;
  font: 700 12.5px 'Manrope', sans-serif;
  letter-spacing: 0.03em;
  cursor: pointer;
  background: transparent;
  color: var(--muted);
  transition: all 0.2s;
  white-space: nowrap;
}
.seg-btn.active {
  background: var(--accent);
  color: var(--surface);
}
</style>
