<script lang="ts" setup>
import { DateTime } from "luxon";
import { computed } from "vue";
import { VueDatePicker } from "@vuepic/vue-datepicker";

const p = withDefaults(defineProps<{
  value: DateTime;
  format?: string;
}>(), { format: "yyyy-MM-dd" });

const emit = defineEmits<{
  (e: "update:value", value: DateTime): void;
}>();

const val = computed({
  get: () => p.value?.toJSDate() ?? null,
  set: (modelData: Date | null) => {
    if (modelData) {
      emit("update:value", DateTime.fromJSDate(modelData));
    }
  }
});

</script>

<template>
  <VueDatePicker v-model="val" :formats="{ input: format }" :enable-time-picker="false" />
</template>