<script lang="ts" setup>
import { nextTick, ref } from "vue";
import { Filter, X } from "@lucide/vue";
import Button from "./Button.vue";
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

const editingColumn = ref<DataTableColumn | null>(null);
const draftFilterValue = ref("");
const modalInputRef = ref<HTMLInputElement | null>(null);

const isFiltered = (key: string) => Boolean((props.filters[key] ?? "").trim());

const openFilterModal = async (column: DataTableColumn) => {
  editingColumn.value = column;
  draftFilterValue.value = props.filters[column.key] ?? "";
  await nextTick();
  modalInputRef.value?.focus();
};

const closeFilterModal = () => {
  editingColumn.value = null;
};

const applyFilter = () => {
  if (!editingColumn.value) return;
  emit("filter", editingColumn.value.key, draftFilterValue.value.trim());
  closeFilterModal();
};

const clearFilter = () => {
  if (!editingColumn.value) return;
  emit("filter", editingColumn.value.key, "");
  closeFilterModal();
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
            <div class="th-content">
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

              <button
                v-if="column.filterable"
                type="button"
                class="filter-toggle-button"
                :class="{ active: isFiltered(column.key) }"
                :aria-label="`${column.label}のフィルタ`"
                title="フィルタ設定"
                @click.stop="openFilterModal(column)"
              >
                <Filter :size="14" />
              </button>
            </div>
          </th>
          <th v-if="selectLabel" class="is-center">{{ selectLabel }}</th>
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
            placeholder="絞り込み文字列を入力..."
          />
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

  .th-content {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    vertical-align: middle;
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

  .filter-toggle-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 2px 3px;
    border: 1px solid transparent;
    border-radius: 3px;
    background: transparent;
    color: var(--ui-text-sub, #666666);
    cursor: pointer;
    transition: all 0.15s ease-in-out;
    flex-shrink: 0;

    &:hover {
      color: var(--ui-primary, #974545);
      border-color: var(--ui-border, #cccccc);
      background: var(--ui-btn-sub-bg, #ffffff);
    }

    &.active {
      color: var(--ui-btn-main-font, #ffffff);
      background: var(--ui-primary, #974545);
      border-color: var(--ui-primary, #974545);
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
  width: 320px;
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

    .footer-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
    }
  }
}
</style>
