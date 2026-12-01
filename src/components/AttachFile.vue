<script lang='ts' setup>
import { computed } from "vue";
import { FileText } from "@lucide/vue";
import UrlUtils from "../utils/UrlUtils";

const p = defineProps<{
  link: string;
}>()

const safeLink = computed(() => {
  return UrlUtils.safeUrl(p.link);
});

const isImage = computed(() => {
  if (!safeLink.value) {
    return false;
  }
  const last = safeLink.value.lastIndexOf('.');
  if (last === -1) {
    return false;
  }
  const ext = safeLink.value.slice(last + 1).toLowerCase();

  return ext === "bmp" ||
    ext === "jpg" ||
    ext === "jpeg" ||
    ext === "png" ||
    ext === "gif";
});
</script>
<template>
  <a v-if="safeLink" :href="safeLink" target="_blank" rel="noopener noreferrer">
    <img v-if="isImage" class="mini" :src="safeLink" />
    <FileText v-else class="icon" />
  </a>
</template>
<style lang="scss" scoped>
.mini {
  max-width: 100px;
  max-height: 100px;
}
.icon {
  width: 1.5em;
  height: 1.5em;
  display: inline-block;
  vertical-align: middle;
}
</style>
