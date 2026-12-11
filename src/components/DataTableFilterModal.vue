<script lang="ts" setup>
import { computed, nextTick, ref, watch } from "vue";
import { X } from "@lucide/vue";
import Button from "./Button.vue";
import { formatFilterOptionLabel } from "../utils/DataTableFilterUtils";
import type { DataTableColumn } from "../types/DataTable";

const props = withDefaults(
  defineProps<{
    column: DataTableColumn | null;
    clientSide?: boolean;
    initialFilterValue?: string;
    allOptions?: string[];
    initialSelectedValues?: Set<string>;
  }>(),
  {
    clientSide: false,
    initialFilterValue: "",
    allOptions: () => [],
    initialSelectedValues: () => new Set<string>(),
  }
);

const emit = defineEmits<{
  close: [];
  apply: [filterValue: string, checkedVisible: string[], visibleOptions: string[]];
  clear: [];
}>();

const draftFilterValue = ref("");
const draftSelectedValues = ref<Set<string>>(new Set());
const modalInputRef = ref<HTMLInputElement | null>(null);

watch(
  () => props.column,
  async (col) => {
    if (!col) return;
    draftFilterValue.value = props.initialFilterValue;
    draftSelectedValues.value = new Set(props.initialSelectedValues);
    await nextTick();
    modalInputRef.value?.focus();
  },
  { immediate: true }
);

const visibleFilterOptions = computed<string[]>(() => {
  const keyword = draftFilterValue.value.trim().toLowerCase();
  if (!keyword) return props.allOptions;
  return props.allOptions.filter(
    (val) =>
      val.toLowerCase().includes(keyword) ||
      formatFilterOptionLabel(val).toLowerCase().includes(keyword)
  );
});

const selectedVisibleCount = computed(
  () =>
    visibleFilterOptions.value.filter((val) =>
      draftSelectedValues.value.has(val)
    ).length
);

const isAllVisibleSelected = computed(
  () =>
    visibleFilterOptions.value.length > 0 &&
    selectedVisibleCount.value === visibleFilterOptions.value.length
);

const isSomeVisibleSelected = computed(
  () =>
    selectedVisibleCount.value > 0 &&
    selectedVisibleCount.value < visibleFilterOptions.value.length
);

const toggleSelectAllVisible = () => {
  const next = new Set(draftSelectedValues.value);
  if (isAllVisibleSelected.value) {
    for (const val of visibleFilterOptions.value) {
      next.delete(val);
    }
  } else {
    for (const val of visibleFilterOptions.value) {
      next.add(val);
    }
  }
  draftSelectedValues.value = next;
};

const toggleFilterOption = (val: string) => {
  const next = new Set(draftSelectedValues.value);
  if (next.has(val)) {
    next.delete(val);
  } else {
    next.add(val);
  }
  draftSelectedValues.value = next;
};

const onApply = () => {
  const visible = visibleFilterOptions.value;
  const checkedVisible = visible.filter((v) => draftSelectedValues.value.has(v));
  emit("apply", draftFilterValue.value.trim(), checkedVisible, visible);
};
</script>

<template>
  <div
    v-if="column"
    class="ui-filter-modal-backdrop"
    role="dialog"
    aria-modal="true"
    :aria-label="`「${column.label}」で絞り込み`"
    @click.self="emit('close')"
    @keydown.esc="emit('close')"
  >
    <div class="ui-filter-modal">
      <div class="modal-header">
        <h2>「{{ column.label }}」で絞り込み</h2>
        <button
          type="button"
          class="close-btn"
          aria-label="閉じる"
          @click="emit('close')"
        >
          <X class="close-icon" />
        </button>
      </div>
      <hr />
      <form class="modal-content" @submit.prevent="onApply">
        <input
          ref="modalInputRef"
          v-model="draftFilterValue"
          :aria-label="`${column.label}で絞り込み`"
          type="search"
          class="modal-input"
          :placeholder="clientSide ? '候補を検索（文字列一致）...' : '絞り込み文字列を入力...'"
        />
        <div v-if="clientSide" class="filter-checklist-section">
          <div class="filter-checklist-header">
            <label class="filter-option-item filter-select-all">
              <input
                type="checkbox"
                :checked="isAllVisibleSelected"
                :indeterminate.prop="isSomeVisibleSelected"
                @change="toggleSelectAllVisible"
              />
              <span>{{ draftFilterValue.trim() ? '検索結果をすべて選択' : 'すべて選択' }}</span>
            </label>
            <span class="filter-count">{{ selectedVisibleCount }} / {{ visibleFilterOptions.length }}</span>
          </div>
          <div class="filter-options-list">
            <label
              v-for="opt in visibleFilterOptions"
              :key="opt"
              class="filter-option-item"
            >
              <input
                type="checkbox"
                :checked="draftSelectedValues.has(opt)"
                @change="toggleFilterOption(opt)"
              />
              <span class="filter-option-label">{{ formatFilterOptionLabel(opt) }}</span>
            </label>
            <div v-if="visibleFilterOptions.length === 0" class="filter-empty-options">
              一致する候補がありません
            </div>
          </div>
        </div>
        <div class="footer-actions">
          <Button type="button" :isPrimary="false" text="クリア" @click="emit('clear')" />
          <Button type="submit" :isPrimary="true" text="適用" />
        </div>
      </form>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.ui-filter-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 80px;
}

.ui-filter-modal {
  width: 340px;
  max-width: calc(100vw - 32px);
  background: var(--ui-bg-surface, #ffffff);
  color: var(--ui-text, #333333);
  border-radius: 6px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  overflow: hidden;

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.7em 1em 0.5em;

    h2 {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
    }

    .close-btn {
      background: transparent;
      border: none;
      padding: 0;
      color: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;

      .close-icon {
        width: 1.25rem;
        height: 1.25rem;
        display: block;
      }
    }
  }

  hr {
    margin: 0;
    border: 0;
    border-top: 1px solid var(--ui-border-light, #e5e7eb);
  }

  .modal-content {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;

    .modal-input {
      width: 100%;
      box-sizing: border-box;
      padding: 0.45rem 0.6rem;
      border: 1px solid var(--ui-border, #cccccc);
      border-radius: 4px;
      color: var(--ui-text, #333333);
      background: var(--ui-bg, #ffffff);
      font-size: 0.9rem;
    }

    .filter-checklist-section {
      display: flex;
      flex-direction: column;
      border: 1px solid var(--ui-border-light, #e5e7eb);
      border-radius: 4px;
      background: var(--ui-bg, #ffffff);
      overflow: hidden;
    }

    .filter-checklist-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.35rem 0.5rem;
      border-bottom: 1px solid var(--ui-border-light, #e5e7eb);
      background: var(--ui-bg-sub, #f9fafb);
      font-size: 0.82rem;
    }

    .filter-select-all {
      font-weight: 600;
      padding: 0.15rem 0.2rem;
    }

    .filter-count {
      color: var(--ui-text-sub, #666666);
      font-size: 0.78rem;
      white-space: nowrap;
    }

    .filter-options-list {
      display: flex;
      flex-direction: column;
      max-height: 220px;
      overflow-y: auto;
      padding: 0.25rem 0.5rem;
    }

    .filter-option-item {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.28rem 0.2rem;
      border-radius: 3px;
      font-size: 0.85rem;
      cursor: pointer;

      &:hover {
        background: var(--ui-bg-sub, #f3f4f6);
      }

      input[type="checkbox"] {
        margin: 0;
        flex-shrink: 0;
        cursor: pointer;
        accent-color: var(--ui-primary, #974545);
      }
    }

    .filter-option-label {
      word-break: break-word;
      line-height: 1.3;
    }

    .filter-empty-options {
      padding: 0.75rem 0.5rem;
      text-align: center;
      font-size: 0.82rem;
      color: var(--ui-text-sub, #666666);
    }

    .footer-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
    }
  }
}
</style>
