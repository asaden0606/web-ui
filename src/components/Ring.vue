<script lang='ts' setup>
import ring from '../assets/img/loading.gif';
withDefaults(defineProps<{
    size?: string;
}>(), {
    size: "40px"
});

</script>
<template>
    <img :src="ring" :style="{ width: size, height: size }" />
</template> 
<style scoped></style>

