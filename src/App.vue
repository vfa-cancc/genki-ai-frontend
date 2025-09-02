<template>
  <router-view />
</template>

<script lang="ts">
import { useClient } from 'villus';
import { defineComponent } from 'vue';

import { villusClient } from './utils/request';
// https://github.com/logaretm/villus/issues/131

export default defineComponent({
  name: 'App',

  setup() {
    useClient(villusClient());
  },
});
</script>
