<script setup lang="ts">
import { computed, reactive, watch } from "vue";

import IgnorableArea from "@/components/IgnorableArea.vue";
import LineDiff from "@/components/LineDiff/LineDiff.vue";
import ResultBox from "@/components/ResultBox.vue";
import { applyAddressCorrections, findAddressSuggestions, type AddressSuggestion } from "@/helpers/addressCorrections";

const props = defineProps<{ result: string }>();

const emits = defineEmits<{ checkFinished: [event: { problem: string; count: number }] }>();

const problems = computed(() => {
  const found = findAddressSuggestions(props.result);
  emits("checkFinished", {
    problem: "invalidAddress",
    count: found.length,
  });
  return found;
});

const hasApplicableSuggestions = computed(() => problems.value.some((problem) => problem.canApply));
const corrections = reactive(new Map<number, string>());
const corrected = computed(() => applyAddressCorrections(props.result, corrections));
const toggleCorrection = ({ index, formatted }: AddressSuggestion) => {
  if (corrections.has(index)) {
    corrections.delete(index);
  } else {
    corrections.set(index, formatted);
  }
};

watch(() => props.result, () => corrections.clear());
</script>

<template>
  <div v-if="problems.length">
    <h3>ノンブルに修正提案があります：</h3>
    <IgnorableArea>
      <ul class="note">
        <li><del>青の箇所</del>は削除、<ins>赤の箇所</ins>は追記の提案です。</li>
        <li v-if="hasApplicableSuggestions">チェックした行だけを下の索引に反映します。チェックを外すと元に戻ります。</li>
      </ul>
      <ul class="suggestions">
        <li v-for="problem in problems" :key="problem.index">
          <label v-if="problem.canApply">
            <input type="checkbox" :checked="corrections.has(problem.index)" @change="toggleCorrection(problem)" />
            {{ problem.index + 1 }}行目に反映
          </label>
          <span v-else>{{ problem.index + 1 }}行目（要確認）</span>
          <span><LineDiff :from="problem.original" :to="problem.formatted" /></span>
        </li>
      </ul>
      <template v-if="hasApplicableSuggestions">
        <h4 aria-live="polite">修正後の索引（{{ corrections.size }}件反映）</h4>
        <ResultBox :result="corrected" verbatim />
      </template>
    </IgnorableArea>
  </div>
</template>

<style scoped>
ul.note {
  font-size: 0.8em;
  border: 1px solid gray;
  border-radius: 4px;
  max-width: 90%;
  margin: 8px auto;
  padding-left: 1.5em;
}
ul.note li {
  list-style: circle;
}

.suggestions {
  list-style: none;
  padding-left: 0.5em;
}
.suggestions li {
  display: flex;
  flex-wrap: wrap;
  column-gap: 1em;
  overflow-wrap: anywhere;
}
.suggestions label {
  cursor: pointer;
}
.suggestions input {
  vertical-align: middle;
}

ins {
  border-radius: 4px;
  background: #ffbebe;
  border: 1px solid tomato;
  text-decoration: none;
}
del {
  background: #a4e5ff;
  border: 1px solid #05374b;
  color: #929292;
  text-decoration: none;
}
</style>
