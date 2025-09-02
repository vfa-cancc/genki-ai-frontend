import { createI18n, I18n } from 'vue-i18n';
import messages from '../i18n';

export let i18n: I18n;

export default ({ app }) => {
  // Create I18n instance
  i18n = createI18n({
    locale: 'ja-JP',
    fallbackLocale: 'en-US',
    legacy: false,
    globalInjection: true,
    messages,
  });

  // Tell app to use the I18n instance
  app.use(i18n);
};
