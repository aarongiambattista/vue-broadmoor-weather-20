<script setup>
/**
 * BaseChart — thin ECharts wrapper shared by every panel.
 *
 * Pattern from the handoff's worked example: echarts.init in onMounted, re-set the
 * option whenever it changes, ResizeObserver to stay responsive, dispose on unmount.
 * The raw chart instance is exposed so parents can dispatch actions (e.g. reset the
 * dataZoom on the comfort + pressure charts). A settle re-render fires once fonts
 * are ready so off-screen panels measure correctly on first paint.
 */
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  option: { type: Object, required: true },
  height: { type: String, default: '300px' },
})

const el = ref(null)
let chart = null
let ro = null

function apply() {
  if (chart && props.option) chart.setOption(props.option, { notMerge: true })
}

onMounted(() => {
  chart = echarts.init(el.value)
  apply()
  ro = new ResizeObserver(() => chart && chart.resize())
  ro.observe(el.value)
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => chart && chart.resize())
  }
})

onBeforeUnmount(() => {
  ro && ro.disconnect()
  chart && chart.dispose()
  chart = null
})

watch(() => props.option, apply, { deep: false })

defineExpose({
  getChart: () => chart,
  resize: () => chart && chart.resize(),
})
</script>

<template>
  <div ref="el" class="base-chart" :style="{ height }"></div>
</template>

<style scoped>
.base-chart {
  width: 100%;
}
</style>
