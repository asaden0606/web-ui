<script lang="ts" setup>
import { computed } from "vue";
import DataTable from "./DataTable.vue";
import type { DataTableColumn, DataTableRow } from "../types/DataTable";
import type { BBSListItem } from "../types/bbs";
import { formatDateLabel } from "../utils/DateText";
import {
  DEFAULT_BBS_KIND_LABELS,
  DEFAULT_BBS_STATUS_LABELS,
} from "../utils/BbsThreadListUtils";

const props = withDefaults(
  defineProps<{
    threads: BBSListItem[];
    kindLabels?: Readonly<Record<string, string>>;
    statusLabels?: Readonly<Record<string, string>>;
    emptyText?: string;
    selectLabel?: string;
  }>(),
  {
    kindLabels: () => DEFAULT_BBS_KIND_LABELS,
    statusLabels: () => DEFAULT_BBS_STATUS_LABELS,
    emptyText: "該当する掲示板はありません。",
    selectLabel: "詳細",
  }
);

const emit = defineEmits<{
  threadSelected: [threadId: number];
}>();

const columns: DataTableColumn[] = [
  { key: "threadId", label: "スレッドID", align: "center", sortable: true, filterable: true },
  { key: "title", label: "タイトル", sortable: true, filterable: true },
  { key: "requestKind", label: "種別", align: "center", sortable: true, filterable: true },
  { key: "status", label: "状態", align: "center", sortable: true, filterable: true },
  { key: "resNum", label: "レス数", align: "right", sortable: true, filterable: true },
  { key: "userName", label: "最終投稿者", sortable: true, filterable: true },
  { key: "updateTime", label: "更新日時", align: "center", sortable: true, filterable: true },
];

const rows = computed<DataTableRow[]>(() =>
  props.threads.map((thread) => ({
    key: thread.threadId,
    cells: {
      threadId: thread.threadId,
      title: thread.title,
      requestKind: props.kindLabels[thread.requestKind] ?? thread.requestKind,
      status: props.statusLabels[thread.status] ?? thread.status,
      resNum: thread.resNum,
      userName: thread.userName,
      updateTime: formatDateLabel(thread.updateTime, ""),
    },
  }))
);

const onRowSelected = (key: string | number) => {
  if (typeof key === "number") {
    emit("threadSelected", key);
  }
};
</script>

<template>
  <div class="bbs-thread-list">
    <DataTable
      :columns="columns"
      :rows="rows"
      clientSide
      defaultSortKey="updateTime"
      defaultSortOrder="desc"
      :emptyText="emptyText"
      :selectLabel="selectLabel"
      @rowSelected="onRowSelected"
    />
  </div>
</template>

<style lang="scss" scoped>
.bbs-thread-list {
  width: 100%;

  :deep(.ui-data-table) {
    table-layout: auto;

    .column-threadid,
    .column-requestkind,
    .column-status,
    .column-resnum,
    .column-username,
    .column-updatetime {
      width: 1%;
      white-space: nowrap;
    }

    .column-title {
      width: auto;
      min-width: 16rem;
      white-space: normal;
      overflow-wrap: anywhere;
    }
  }
}
</style>
