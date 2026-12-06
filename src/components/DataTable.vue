<script lang="ts" setup>
import { computed, nextTick, reactive, ref } from "vue";
import { ArrowDown, ArrowUp, Filter, X } from "@lucide/vue";
import Button from "./Button.vue";
import {
  collectFilterOptions,
  formatFilterOptionLabel,
  matchesRowFilter,
} from "../utils/DataTableFilterUtils";
import type {
  DataTableColumn,
  DataTableRow,
  DataTableSortOrder,
} from "../types/DataTable";

const props = withDefaults(
  defineProps<{
    columns: DataTableColumn[];
    rows: DataTableRow[];
    emptyText?: string;
    selectLabel?: string;
    sortKey?: string;
    sortOrder?: DataTableSortOrder;
    filters?: Record<string, string>;
    clientSide?: boolean;
    defaultSortKey?: string;
    defaultSortOrder?: DataTableSortOrder;
    externalFilter?: boolean;
    showEmptyRow?: boolean;
  }>(),
  {
    emptyText: "表示するデータがありません。",
    sortKey: "",
    sortOrder: "asc",
    filters: () => ({}),
    clientSide: false,
    defaultSortKey: "",
    defaultSortOrder: "asc",
    externalFilter: false,
    showEmptyRow: true,
  }
);

const emit = defineEmits<{
  sort: [key: string];
  filter: [key: string, value: string];
  openFilter: [key: string];
  rowSelected: [key: string | number];
}>();

const internalSortKey = ref(props.defaultSortKey);
const internalSortOrder = ref<DataTableSortOrder>(props.defaultSortOrder);
const internalFilters = reactive<Record<string, string>>({});
const internalValueFilters = reactive<Record<string, Set<string> | null>>({});

const activeSortKey = computed(() =>
  props.clientSide ? internalSortKey.value : props.sortKey
);
const activeSortOrder = computed(() =>
  props.clientSide ? internalSortOrder.value : props.sortOrder
);
const activeFilters = computed(() =>
  props.clientSide ? internalFilters : props.filters
);

const editingColumn = ref<DataTableColumn | null>(null);
const draftFilterValue = ref("");
const draftSelectedValues = ref<Set<string>>(new Set());
const modalInputRef = ref<HTMLInputElement | null>(null);

const isFiltered = (column: DataTableColumn) =>
  Boolean(
    column.filtered ||
      (activeFilters.value[column.key] ?? "").trim() ||
      (props.clientSide && internalValueFilters[column.key] != null)
  );

const allFilterOptions = computed<string[]>(() => {
  if (!props.clientSide || !editingColumn.value) return [];
  return collectFilterOptions(
    props.rows,
    props.columns,
    editingColumn.value.key,
    internalFilters,
    internalValueFilters
  );
});

const visibleFilterOptions = computed<string[]>(() => {
  const keyword = draftFilterValue.value.trim().toLowerCase();
  if (!keyword) return allFilterOptions.value;
  return allFilterOptions.value.filter(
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

const displayRows = computed(() => {
  if (!props.clientSide) {
    return props.rows;
  }

  const filtered = props.rows.filter((row) =>
    props.columns.every((col) => {
      if (!col.filterable) return true;
      return matchesRowFilter(
        row.cells[col.key],
        internalFilters[col.key] ?? "",
        internalValueFilters[col.key]
      );
    })
  );

  const key = internalSortKey.value;
  if (!key) return filtered;

  const order = internalSortOrder.value === "asc" ? 1 : -1;
  return [...filtered].sort((a, b) => {
    const va = a.cells[key];
    const vb = b.cells[key];
    if (typeof va === "number" && typeof vb === "number") {
      return (va - vb) * order;
    }
    return String(va ?? "").localeCompare(String(vb ?? ""), "ja") * order;
  });
});

const onSortClick = (column: DataTableColumn) => {
  if (!column.sortable) return;
  if (props.clientSide) {
    if (internalSortKey.value === column.key) {
      internalSortOrder.value = internalSortOrder.value === "asc" ? "desc" : "asc";
    } else {
      internalSortKey.value = column.key;
      internalSortOrder.value = "asc";
    }
  }
  emit("sort", column.key);
};

const openFilterModal = async (column: DataTableColumn) => {
  if (props.externalFilter) {
    emit("openFilter", column.key);
    return;
  }
  editingColumn.value = column;
  draftFilterValue.value = activeFilters.value[column.key] ?? "";
  if (props.clientSide) {
    const existingSet = internalValueFilters[column.key];
    if (existingSet) {
      draftSelectedValues.value = new Set(existingSet);
    } else if (draftFilterValue.value.trim()) {
      draftSelectedValues.value = new Set(visibleFilterOptions.value);
    } else {
      draftSelectedValues.value = new Set(allFilterOptions.value);
    }
  }
  await nextTick();
  modalInputRef.value?.focus();
};

const closeFilterModal = () => {
  editingColumn.value = null;
};

const applyFilter = () => {
  if (!editingColumn.value) return;
  const key = editingColumn.value.key;
  const val = draftFilterValue.value.trim();

  if (props.clientSide) {
    const visible = visibleFilterOptions.value;
    const checkedVisible = visible.filter((v) => draftSelectedValues.value.has(v));

    if (!val && checkedVisible.length === allFilterOptions.value.length) {
      internalFilters[key] = "";
      internalValueFilters[key] = null;
      emit("filter", key, "");
    } else if (val && checkedVisible.length === visible.length) {
      internalFilters[key] = val;
      internalValueFilters[key] = null;
      emit("filter", key, val);
    } else {
      internalFilters[key] = "";
      internalValueFilters[key] = new Set(checkedVisible);
      emit("filter", key, checkedVisible.join(","));
    }
  } else {
    emit("filter", key, val);
  }
  closeFilterModal();
};

const clearFilter = () => {
  if (!editingColumn.value) return;
  if (props.clientSide) {
    internalFilters[editingColumn.value.key] = "";
    internalValueFilters[editingColumn.value.key] = null;
  }
  emit("filter", editingColumn.value.key, "");
  closeFilterModal();
};

const sortDirection = (key: string) => {
  if (activeSortKey.value !== key) return "none";
  return activeSortOrder.value === "asc" ? "ascending" : "descending";
};

const formatHeaderLines = (label: string): string[] => {
  if (!label) return [];
  return label.split(/[\n_\uFF3F]/);
};

const columnClass = (key: string) =>
  `column-${key.toLowerCase().replace(/[^a-z0-9_-]/g, "_")}`;
</script>

<template>
  <div class="ui-data-table-wrap">
    <table class="ui-data-table">
      <thead>
        <tr>
          <slot name="prepend-columns-header" />
          <th
            v-for="column in columns"
            :key="column.key"
            :class="[
              `is-${column.align ?? 'left'}`,
              columnClass(column.key),
              column.headerClass,
            ]"
            :aria-sort="sortDirection(column.key)"
          >
            <div class="th-content">
              <button
                v-if="column.sortable"
                type="button"
                class="sort-button"
                @click="onSortClick(column)"
              >
                <span class="th-title">
                  <template v-for="(line, idx) in formatHeaderLines(column.label)" :key="idx">
                    <span v-if="idx > 0"><br /></span>{{ line }}
                  </template>
                </span>
                <span v-if="activeSortKey === column.key" class="sort-icon" aria-hidden="true">
                  <ArrowUp v-if="activeSortOrder === 'asc'" :size="14" />
                  <ArrowDown v-else :size="14" />
                </span>
              </button>
              <span v-else class="th-title">
                <template v-for="(line, idx) in formatHeaderLines(column.label)" :key="idx">
                  <span v-if="idx > 0"><br /></span>{{ line }}
                </template>
              </span>

              <button
                v-if="column.filterable"
                type="button"
                class="filter-toggle-button"
                :class="{ active: isFiltered(column) }"
                :aria-label="`${column.label}のフィルタ`"
                title="フィルタ設定"
                @click.stop="openFilterModal(column)"
              >
                <Filter :size="14" />
              </button>
            </div>
          </th>
          <th v-if="selectLabel" class="is-center col-action">{{ selectLabel }}</th>
          <slot name="append-columns-header" />
        </tr>
      </thead>
      <tbody>
        <slot name="prepend-rows" />
        <tr v-for="(row, rowIndex) in displayRows" :key="row.key" :class="row.rowClass">
          <slot name="prepend-columns" :row="row" :rowIndex="rowIndex" />
          <td
            v-for="column in columns"
            :key="column.key"
            :class="[
              `is-${column.align ?? 'left'}`,
              columnClass(column.key),
              column.cellClass,
              row.cellClasses?.[column.key],
            ]"
          >
            <slot
              name="cell"
              :row="row"
              :column="column"
              :value="row.cells[column.key]"
              :rowIndex="rowIndex"
            >
              {{ row.cells[column.key] ?? "" }}
            </slot>
          </td>
          <td v-if="selectLabel" class="is-center col-action">
            <button
              type="button"
              class="select-button"
              @click="emit('rowSelected', row.key)"
            >
              {{ selectLabel }}
            </button>
          </td>
          <slot name="append-columns" :row="row" :rowIndex="rowIndex" />
        </tr>
        <tr v-if="showEmptyRow && displayRows.length === 0">
          <td :colspan="columns.length + (selectLabel ? 1 : 0)" class="empty-cell">
            {{ emptyText }}
          </td>
        </tr>
      </tbody>
    </table>

    <div
      v-if="editingColumn"
      class="ui-filter-modal-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="`「${editingColumn.label}」で絞り込み`"
      @click.self="closeFilterModal"
      @keydown.esc="closeFilterModal"
    >
      <div class="ui-filter-modal">
        <div class="modal-header">
          <h2>「{{ editingColumn.label }}」で絞り込み</h2>
          <button
            type="button"
            class="close-btn"
            aria-label="閉じる"
            @click="closeFilterModal"
          >
            <X class="close-icon" />
          </button>
        </div>
        <hr />
        <form class="modal-content" @submit.prevent="applyFilter">
          <input
            ref="modalInputRef"
            v-model="draftFilterValue"
            :aria-label="`${editingColumn.label}で絞り込み`"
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
            <Button type="button" :isPrimary="false" text="クリア" @click="clearFilter" />
            <Button type="submit" :isPrimary="true" text="適用" />
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.ui-data-table-wrap {
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid var(--ui-border-light, #e5e7eb);
  border-radius: 6px;
}

.ui-data-table {
  width: 100%;
  border-collapse: collapse;
  color: var(--ui-text, #333333);
  font-size: 0.84rem;

  th,
  td {
    padding: 0.5rem 0.6rem;
    border-bottom: 1px solid var(--ui-border-light, #e5e7eb);
    vertical-align: middle;
  }

  th {
    background: var(--ui-table-header-bg, var(--ui-bg-sub, #eeffee));
    color: var(--ui-table-header-text, var(--ui-text-sub, #666666));
    font-weight: 600;
    white-space: nowrap;
  }

  .is-left {
    text-align: left;
  }

  .is-center {
    text-align: center;
  }

  .is-right {
    text-align: right;
  }

  .th-content {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    vertical-align: middle;
  }

  .th-title {
    display: inline-block;
    line-height: 1.2;
  }

  .sort-button {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  .sort-icon {
    display: inline-flex;
    align-items: center;
    color: var(--ui-table-header-icon, var(--ui-primary, #974545));
    flex-shrink: 0;
  }

  .filter-toggle-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 2px 3px;
    border: 1px solid transparent;
    border-radius: 3px;
    background: transparent;
    color: var(--ui-table-header-icon, var(--ui-text-sub, #666666));
    cursor: pointer;
    transition: all 0.15s ease-in-out;
    flex-shrink: 0;

    &:hover {
      color: var(--ui-table-header-icon-hover, var(--ui-primary, #974545));
      border-color: var(--ui-table-header-icon-hover-border, var(--ui-border, #cccccc));
      background: var(--ui-table-header-icon-hover-bg, var(--ui-btn-sub-bg, #ffffff));
    }

    &.active {
      color: var(--ui-table-header-filter-active-text, var(--ui-btn-main-font, #ffffff));
      background: var(--ui-table-header-filter-active-bg, var(--ui-primary, #974545));
      border-color: var(--ui-table-header-filter-active-bg, var(--ui-primary, #974545));
    }
  }

  .select-button {
    padding: 0.25rem 0.8rem;
    border: 1px solid var(--ui-primary, #974545);
    border-radius: 1.5em;
    background: var(--ui-btn-sub-bg, #ffffff);
    color: var(--ui-primary, #974545);
    cursor: pointer;
    white-space: nowrap;
  }

  .empty-cell {
    padding: 1rem;
    color: var(--ui-text-sub, #666666);
    text-align: center;
  }

  tr:last-child td {
    border-bottom: 0;
  }
}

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
