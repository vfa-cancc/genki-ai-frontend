<template>
  <div class="custom-dialog" v-if="visible" @click="onBackdropClick">
    <div class="custom-dialog__container" @click.stop>
      <!-- Title -->
      <div class="custom-dialog__title" v-if="title">
        {{ title }}
      </div>

      <!-- Description -->
      <div
        class="custom-dialog__description"
        v-if="description"
        :style="{ color: descriptionColor }"
      >
        {{ description }}
      </div>

      <!-- Buttons -->
      <div class="custom-dialog__actions">
        <button
          class="custom-dialog__button custom-dialog__button--ok"
          @click="onOk"
        >
          {{ okText }}
        </button>

        <button
          v-if="showCancelButton"
          class="custom-dialog__button custom-dialog__button--cancel"
          @click="onCancel"
        >
          {{ cancelText }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  visible?: boolean;
  title?: string;
  description?: string;
  descriptionColor?: string;
  showCancelButton?: boolean;
  cancelText?: string;
  okText?: string;
  closeOnBackdrop?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  title: '',
  description: '',
  descriptionColor: '$red-600',
  showCancelButton: true,
  cancelText: 'Cancel',
  okText: 'OK',
  closeOnBackdrop: false,
});

const emit = defineEmits(['update:visible', 'ok', 'cancel']);

const onOk = () => {
  emit('ok');
  emit('update:visible', false);
};

const onCancel = () => {
  emit('cancel');
  emit('update:visible', false);
};

const onBackdropClick = () => {
  if (props.closeOnBackdrop) {
    emit('update:visible', false);
  }
};
</script>

<style lang="scss">
// Block: custom-dialog
.custom-dialog {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba($black, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;

  // Element: container
  &__container {
    background: $white;
    border: 1px solid rgba($black, 0.1);
    border-radius: 20px;
    padding: 20px 30px;
    width: 100%;
    max-width: 320px;
    box-shadow: 0 4px 4px 0 rgba($black, 0.25);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  // Element: title
  &__title {
    font-size: 16px;
    font-weight: 400;
    color: $black;
    margin-bottom: 16px;
    line-height: 1.4;
  }

  // Element: description
  &__description {
    font-size: 14px;
    margin-bottom: 24px;
    line-height: 1.5;
    white-space: pre-line;
  }

  // Element: actions
  &__actions {
    display: flex;
    gap: 30px;
    width: 100%;
    justify-content: center;

    // Special layout for single button
    &:has(.custom-dialog__button:only-child) {
      .custom-dialog__button {
        width: 100px;
      }
    }
  }

  // Element: button
  &__button {
    height: 32px;
    padding: 4px 12px;
    border-radius: 20px;
    border: none;
    font-size: 15px;
    font-weight: 400;
    cursor: pointer;
    transition: all 0.2s ease;
    min-width: 80px;

    // Modifier: cancel button
    &--cancel {
      background: $gray-100;
      color: $gray-900;

      &:hover {
        background: $gray-600;
      }
    }

    // Modifier: ok button
    &--ok {
      background: $blue-200;
      color: rgba($black, 0.7);

      &:hover {
        background: $blue-300;
      }
    }
  }
}
</style>
