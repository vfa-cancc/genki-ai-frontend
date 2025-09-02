<template>
  <div class="custom-input">
    <label class="custom-input__label">{{ label }}</label>

    <div class="custom-input__container">
      <input
        :type="inputType"
        autocomplete="off"
        :value="modelValue"
        :placeholder="placeholder"
        @input="
          $emit('update:modelValue', ($event.target as HTMLInputElement).value)
        "
        @blur="$emit('blur')"
        class="custom-input__field"
        :class="{ 'custom-input__field--error': hasError }"
      />

      <!-- Right side icon/button -->
      <button
        v-if="hasRightIcon"
        type="button"
        @click="
          handleRightIconClick();
          $emit('right-icon-click');
        "
        class="custom-input__icon-btn"
      >
        <img :src="currentRightIcon" alt="" class="custom-input__icon" />
      </button>
    </div>

    <!-- Error message -->
    <div v-if="errorMessage" class="custom-input__error">
      {{ errorMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';

interface Props {
  modelValue: string;
  label: string;
  type?: 'text' | 'password' | 'email';
  placeholder?: string;
  rules?: Array<(val: string) => boolean | string>;
  // Icon props
  rightIcon?: string;
  rightIconToggle?: string; // Alternative icon for toggle states
  // Clear error callback
  onValueChange?: () => void;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  placeholder: '',
  rules: () => [],
});

defineEmits<{
  'update:modelValue': [value: string];
  blur: [];
  'right-icon-click': [];
}>();

// Generic toggle state (can be used for password visibility, etc.)
const isToggled = ref(false);

const inputType = computed(() => {
  if (props.type === 'password' && props.rightIconToggle) {
    return isToggled.value ? 'text' : 'password';
  }
  return props.type;
});

const hasRightIcon = computed(() => {
  return !!props.rightIcon;
});

const currentRightIcon = computed(() => {
  // If has toggle icon and is toggled state
  if (props.rightIconToggle && isToggled.value) {
    return props.rightIconToggle;
  }
  // Default to rightIcon
  return props.rightIcon || '';
});

const errorMessage = computed(() => {
  if (!props.rules || props.rules.length === 0) return '';

  for (const rule of props.rules) {
    const result = rule(props.modelValue);
    if (result !== true) {
      return result as string;
    }
  }
  return '';
});

const hasError = computed(() => {
  return errorMessage.value !== '';
});

const handleRightIconClick = () => {
  if (props.rightIconToggle) {
    isToggled.value = !isToggled.value;
  }
};

// Watch for model value changes and call onValueChange callback
watch(
  () => props.modelValue,
  () => {
    if (props.onValueChange) {
      props.onValueChange();
    }
  }
);
</script>

<style lang="scss" scoped>
@import 'src/css/quasar.variables.scss';

// Block: custom-input
.custom-input {
  margin-bottom: 8px;

  // Element: label
  &__label {
    display: block;
    margin-bottom: 4px;
    font-size: 12px;
    font-weight: 400;
    color: rgba($black, 0.4);
  }

  // Element: container
  &__container {
    position: relative;
  }

  // Element: field (main input)
  &__field {
    width: 100%;
    max-height: 40px;
    padding: 8px 16px;
    border: 1px solid $gray-600;
    border-radius: 25px;
    font-size: 15px;
    transition: border-color 0.3s ease;

    &:focus {
      outline: none;
      border-color: $blue-500;
    }

    &::placeholder {
      color: $gray-800;
    }

    // Modifier: error state
    &--error {
      border-color: rgba($red-800, 0.6);
    }
  }

  // Element: icon button
  &__icon-btn {
    position: absolute;
    right: 16px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      opacity: 0.7;
    }
  }

  // Element: icon
  &__icon {
    width: 18px;
    height: 18px;
    object-fit: contain;
    transition: opacity 0.3s ease;
  }

  // Element: error message
  &__error {
    margin-top: 4px;
    font-size: 10px;
    color: rgba($red-800, 0.6);
  }
}
</style>
