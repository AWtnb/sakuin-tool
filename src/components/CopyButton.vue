<template>
  <button @click="copy" :class="{ done: copied }">コピー</button>
</template>

<script lang="ts">
export default {
  name: "CopyButton",
  props: {
    verbatim: Boolean,
    copyStr: {
      type: String,
    },
  },
  data: function () {
    return {
      copied: false,
    };
  },
  methods: {
    copy: function () {
      const text = String(this.copyStr);
      navigator.clipboard.writeText(this.verbatim ? text : text.replace(/&amp;/g, "&"));
      this.copied = true;
    },
  },
  watch: {
    copyStr: function () {
      this.copied = false;
    },
  },
};
</script>

<style scoped>
button {
  position: relative;
}
button.done::after {
  position: absolute;
  content: "\2714";
  right: 4px;
}
</style>
