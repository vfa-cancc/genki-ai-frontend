<script setup lang="ts"></script>

<template>
  <q-layout>
    <q-page-container class="main-layout">
      <!-- This is where pages get injected -->
      <q-page class="main-layout__page">
        <router-view :key="$route.path" />
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<style lang="scss" scoped>
// Block: main-layout
.main-layout {
  background-color: white;
  margin: 0;
  padding: 0;

  // Element: page
  &__page {
    margin: 0;
    padding: 0;
    width: 100vw;
    height: 100vh;
  }
}
</style>
