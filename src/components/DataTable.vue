<script lang="ts" setup>
import { computed, reactive, ref } from "vue";
import { ArrowDown, ArrowUp, Filter } from "@lucide/vue";
import DataTableFilterModal from "./DataTableFilterModal.vue";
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
const initialFilterValue = ref("");
const initialSelectedValues = ref<Set<string>>(new Set());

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

const openFilterModal = (column: DataTableColumn) => {
  if (props.externalFilter) {
    emit("openFilter", column.key);
    return;
  }
  editingColumn.value = column;
  const currentFilter = activeFilters.value[column.key] ?? "";
  initialFilterValue.value = currentFilter;
  if (props.clientSide) {
    const existingSet = internalValueFilters[column.key];
    if (existingSet) {
      initialSelectedValues.value = new Set(existingSet);
    } else if (currentFilter.trim()) {
      const keyword = currentFilter.trim().toLowerCase();
      initialSelectedValues.value = new Set(
        allFilterOptions.value.filter(
          (val) =>
            val.toLowerCase().includes(keyword) ||
            formatFilterOptionLabel(val).toLowerCase().includes(keyword)
        )
      );
    } else {
      initialSelectedValues.value = new Set(allFilterOptions.value);
    }
  }
};

const closeFilterModal = () => {
  editingColumn.value = null;
};

const applyFilter = (val: string, checkedVisible: string[], visible: string[]) => {
  if (!editingColumn.value) return;
  const key = editingColumn.value.key;

  if (props.clientSide) {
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

    <DataTableFilterModal
      :column="editingColumn"
      :clientSide="clientSide"
      :initialFilterValue="initialFilterValue"
      :allOptions="allFilterOptions"
      :initialSelectedValues="initialSelectedValues"
      @close="closeFilterModal"
      @apply="applyFilter"
      @clear="clearFilter"
    />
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
</style>
