<template>
  <div class="login">
    <!-- Background -->
    <div class="full-screen bg-white flex flex-center">
      <!-- Main login card -->
      <div class="q-pa-md">
        <q-card class="login__card" flat>
          <!-- Company header -->
          <q-card-section class="login__header text-center">
            <!-- Company Logo -->
            <img src="/images/auth/logo-white.png" class="login__logo" />
          </q-card-section>

          <!-- Login form -->
          <q-card-section class="login__content bg-white">
            <form
              @submit.prevent="handleLogin"
              class="login__form"
              data-testid="formLogin"
            >
              <CustomInput
                v-model.trim="email"
                :label="t('login.userId')"
                type="email"
                data-testid="email"
                @input="handleEmailInput"
                :rules="emailValidationRules"
              />

              <CustomInput
                v-model="password"
                :label="t('login.password')"
                type="password"
                data-testid="password"
                right-icon="/images/auth/icon-hide-password.png"
                right-icon-toggle="/images/auth/icon-show-password.png"
                @input="handlePasswordInput"
                :on-value-change="clearPasswordError"
                :rules="passwordValidationRules"
              />

              <button
                type="submit"
                class="login__submit-button"
                :disabled="store.getIsLoading"
                data-cy="submit"
                data-testid="submit"
              >
                {{ t('login.loginButton') }}
              </button>
            </form>

            <!-- Forgot password link -->
            <div class="login__forgot-password">
              <button
                type="button"
                class="login__forgot-password-button"
                @click="handleForgotPassword"
              >
                {{ t('login.forgotPassword') }}
              </button>
            </div>
          </q-card-section>

          <!-- Loading overlay -->
          <q-inner-loading :showing="store.getIsLoading" />
        </q-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { authStore } from '../../stores/auth/auth_store';
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import CustomInput from '../others/CustomInput.vue';
import { useMutation } from 'villus';
import { mutationLoginUser } from '../../pages/auth/graphql/mutationLoginUser';
import { ROUTER } from '../../utils/routerConstant';
import { EMAIL_PATTERN } from '../../utils';

// Composables
const router = useRouter();
const store = authStore();
const { t } = useI18n();

onMounted(() => {
  try {
    useMutation(mutationLoginUser);
  } catch (error) {}
});

// Reactive data
const email = ref('');
const password = ref('');

// Track if fields have been touched by user
const emailTouched = ref(false);
const passwordTouched = ref(false);

// Computed properties
const isFormValid = computed(() => {
  const emailTrimmed = email.value.trim();
  const passwordTrimmed = password.value.trim();

  return (
    emailTrimmed !== '' &&
    passwordTrimmed !== '' &&
    passwordTrimmed.length >= 8 && // Add password length validation
    EMAIL_PATTERN.test(emailTrimmed)
  );
});

// Validation rules for email (only show error after touched)
const emailValidationRules = computed(() => [
  (val: string) => {
    if (!emailTouched.value) return true; // Don't validate if not touched
    return (val && val.length > 0) || t('login.userAccountRequired');
  },
  (val: string) => {
    if (!emailTouched.value) return true; // Don't validate if not touched
    return EMAIL_PATTERN.test(val) || t('login.invalidEmail');
  },
]);

// Validation rules for password (only show error after touched)
const passwordValidationRules = computed(() => [
  (val: string) => {
    if (!passwordTouched.value) return true; // Don't validate if not touched
    return (val !== null && val !== '') || t('login.passwordRequired');
  },
  (val: string) => {
    if (!passwordTouched.value) return true; // Don't validate if not touched
    return (val && val.length >= 8) || t('login.passwordMinLength');
  },
  () => !store.getLoginError || t(store.getLoginError),
]);

// Methods
// Handle email input - mark as touched when user starts typing
const handleEmailInput = () => {
  if (email.value.length > 0 && !emailTouched.value) {
    emailTouched.value = true;
  }
};

// Handle password input - mark as touched when user starts typing
const handlePasswordInput = () => {
  if (password.value.length > 0 && !passwordTouched.value) {
    passwordTouched.value = true;
  }
};

// Handle user login form submission
async function handleLogin() {
  // Validate form using computed property
  if (!isFormValid.value) {
    return;
  }

  // Get trimmed values (already validated)
  const emailValue = email.value.trim();
  const passwordValue = password.value.trim();

  try {
    // Call auth store login method
    let response = await store.handelLogin({
      email: emailValue,
      password: passwordValue,
    });

    // Redirect to home on successful login
    if (response?.statusCode === 200) {
      if (store.currentUser && !store.getLoginError) {
        router.replace(ROUTER.AUDIO_CHAT.PATH);
      }
    }
    // Error cases handled in store
  } catch (error) {}
}

// Clear login error when password changes
const clearPasswordError = () => {
  if (store.getLoginError) {
    store.clearLoginError();
  }
};

const handleForgotPassword = () => {
  // TODO: Implement forgot password functionality
};
</script>
<style lang="scss" scoped>
/* Import Quasar variables */
@import 'src/css/quasar.variables.scss';

// Block: login
.login {
  height: 100vh;
  width: 100vw;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;

  // Element: card
  &__card {
    width: 400px;
    border-radius: 20px;
    box-shadow: 0 4px 4px 0 rgba($black, 0.25) !important;
    overflow: hidden;
    background: white;
    position: relative;
  }

  // Element: header (company header)
  &__header {
    background: $blue-500;
    min-height: auto !important;
    height: auto !important;
    line-height: 1 !important;
    padding: 8px !important;
  }

  // Element: logo
  &__logo {
    height: 48px;
    object-fit: contain;
    display: block;
    margin: 0 auto;
  }

  // Element: content (main content area)
  &__content {
    padding: 20px 16px 6px 16px;
  }

  // Element: form
  &__form {
    padding-left: 48px;
    padding-right: 48px;
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  // Element: submit button
  &__submit-button {
    height: 44px;
    width: 120px;
    font-size: 15px;
    font-weight: 400;
    background: $blue-500;
    border: none;
    border-radius: 25px;
    color: white;
    cursor: pointer;
    transition: background 0.3s ease;
    margin-top: 32px;
    margin-left: auto;
    margin-right: auto;
    display: block;

    &:hover {
      background: $blue-900;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  // Element: forgot password container
  &__forgot-password {
    text-align: start;
    margin-top: 8px;
  }

  // Element: forgot password button
  &__forgot-password-button {
    background: none;
    border: none;
    color: $gray-900;
    font-size: 12px;
    cursor: pointer;
    text-decoration: none;
    padding: 4px;

    &:hover {
      color: $blue-500;
      text-decoration: underline;
    }
  }
}

:deep(.q-inner-loading) {
  border-radius: 20px !important;
}

/* Responsive design */
@media (max-width: 480px) {
  .login__card {
    width: calc(100vw - 32px);
    margin: 0 16px;
  }
}
</style>
