<template>
  <div class="box">
    <textarea :value="result" placeholder="result" readonly></textarea>
    <CopyButton :copyStr="result" :verbatim="verbatim" />
  </div>
</template>

<script lang="ts">
import CopyButton from "@/components/CopyButton.vue";

export default {
  name: "ResultBox",
  props: {
    verbatim: Boolean,
    result: {
      type: String,
    },
  },
  components: {
    CopyButton,
  },
};
</script>

<style scoped>
.box {
  margin: 6px auto;
}
</style>
