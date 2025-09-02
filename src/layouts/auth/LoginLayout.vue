<script setup lang="ts"></script>

<template>
  <q-layout>
    <q-page-container class="login-layout">
      <!-- This is where pages get injected -->
      <q-page class="login-layout__page">
        <router-view />
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<style lang="scss" scoped>
// Block: login-layout
.login-layout {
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
