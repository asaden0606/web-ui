<script lang="ts" setup>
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
  }>(),
  {
    emptyText: "表示するデータがありません。",
    sortKey: "",
    sortOrder: "asc",
    filters: () => ({}),
  }
);

const emit = defineEmits<{
  sort: [key: string];
  filter: [key: string, value: string];
  rowSelected: [key: string | number];
}>();

const updateFilter = (key: string, event: Event) => {
  const target = event.target;
  if (target instanceof HTMLInputElement) {
    emit("filter", key, target.value);
  }
};

const sortDirection = (key: string) => {
  if (props.sortKey !== key) return "none";
  return props.sortOrder === "asc" ? "ascending" : "descending";
};

const columnClass = (key: string) =>
  `column-${key.toLowerCase().replace(/[^a-z0-9_-]/g, "_")}`;
</script>

<template>
  <div class="ui-data-table-wrap">
    <table class="ui-data-table">
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            :class="[`is-${column.align ?? 'left'}`, columnClass(column.key)]"
            :aria-sort="sortDirection(column.key)"
          >
            <button
              v-if="column.sortable"
              type="button"
              class="sort-button"
              @click="emit('sort', column.key)"
            >
              {{ column.label }}
              <span v-if="sortKey === column.key" aria-hidden="true">
                {{ sortOrder === "asc" ? "↑" : "↓" }}
              </span>
            </button>
            <span v-else>{{ column.label }}</span>
          </th>
          <th v-if="selectLabel" class="is-center">{{ selectLabel }}</th>
        </tr>
        <tr v-if="columns.some((column) => column.filterable)" class="filter-row">
          <th
            v-for="column in columns"
            :key="column.key"
            :class="columnClass(column.key)"
          >
            <input
              v-if="column.filterable"
              :aria-label="`${column.label}で絞り込み`"
              :value="filters[column.key] ?? ''"
              type="search"
              @input="updateFilter(column.key, $event)"
            />
          </th>
          <th v-if="selectLabel"></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.key">
          <td
            v-for="column in columns"
            :key="column.key"
            :class="[`is-${column.align ?? 'left'}`, columnClass(column.key)]"
          >
            {{ row.cells[column.key] ?? "" }}
          </td>
          <td v-if="selectLabel" class="is-center">
            <button
              type="button"
              class="select-button"
              @click="emit('rowSelected', row.key)"
            >
              {{ selectLabel }}
            </button>
          </td>
        </tr>
        <tr v-if="rows.length === 0">
          <td :colspan="columns.length + (selectLabel ? 1 : 0)" class="empty-cell">
            {{ emptyText }}
          </td>
        </tr>
      </tbody>
    </table>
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
    background: var(--ui-bg-sub, #eeffee);
    color: var(--ui-text-sub, #666666);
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

  .filter-row th {
    padding: 0.35rem;
    background: var(--ui-btn-sub-bg, #ffffff);

    input {
      width: 100%;
      min-width: 4rem;
      box-sizing: border-box;
      padding: 0.35rem 0.5rem;
      border: 1px solid var(--ui-border, #cccccc);
      border-radius: 0.4rem;
      color: var(--ui-text, #333333);
      background: var(--ui-btn-sub-bg, #ffffff);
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
