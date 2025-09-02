export default {
  // Common messages
  common: {
    loading: '読み込み中...',
    pleaseWait: 'お待ちください',
    success: '成功',
    error: 'エラー',
    cancel: 'キャンセル',
    confirm: '確認',
    save: '保存',
    delete: '削除',
    edit: '編集',
    close: '閉じる',
    ok: 'OK',
    copyright: 'Copyright © Medimony Co.,Ltd.. All Rights Reserved.',
    messages: {
      networkError:
        'ページにアクセスできません。インタネット接続を確認してください。',
      forceReload:
        '⚠️ 接続が切断されました。\nネットワークをご確認のうえ、ページを再読み込みしてください。',
    },
  },

  // Session messages
  session: {
    expired: 'ログインセッションが期限切れです',
    expiredDescription: '再度ログインしてください',
  },

  // Auth error messages for login system
  auth: {
    error: {
      invalidCredentials:
        'メールアドレスまたはパスワードが正しくありません。再度お試しください。',
      graphqlValidationFailed: 'ログイン情報が無効です。再度確認してください。',
      badUserInput: 'メールアドレスの形式が無効です。再度確認してください。',
      userNotFound: 'アカウントが存在しません。',
      wrongPassword: 'パスワードが正しくありません。再度お試しください。',
      tenantInactive:
        '組織アカウントが無効化されています。管理者にお問い合わせください。',
      userInactive: 'アカウントがロックされています。',
      tenantOwnerInactive:
        '組織の所有者が無効化されています。管理者にお問い合わせください。',
      internalServerError:
        'システムエラーが発生しました。後ほど再度お試しください。',
      networkError:
        'ネットワーク接続エラーです。接続を確認して再度お試しください。',
      unknown: '不明なエラーが発生しました。再度お試しください。',
    },
  },

  // Login related messages
  login: {
    // Form labels
    userId: 'メールアドレス',
    password: 'パスワード',

    // Placeholders
    userIdPlaceholder: '@united.co.jp',
    passwordPlaceholder: 'パスワードを入力してください',

    // Button text
    loginButton: 'ログイン',
    forgotPassword: 'パスワードをお忘れですか？',

    // Validation messages
    userAccountRequired: 'メールアドレスを入力してください。',
    passwordRequired: 'パスワードを入力してください。',
    passwordMinLength: '8桁以上を入力してください',
    invalidEmail: 'メールアドレスの形式が正しくありません',

    // Error messages
    loginError:
      'ページにアクセスできません。インタネット接続を確認してください。',
    loginFailed:
      'メールアドレスか、パスワードにエラーがあります。もう一度ご確認をし、入力してください。',
    userInfoFailed: 'ユーザー情報の取得に失敗しました。',
    networkError: 'ネットワークエラーが発生しました。',
    serverError: 'サーバーエラーが発生しました。',

    // Success messages
    loginSuccess: 'ログインに成功しました',
    welcomeBack: 'お帰りなさい',

    // Loading messages
    loggingIn: 'ログイン中...',
    authenticating: '認証中...',
  },

  // Navigation and routing
  navigation: {
    home: 'ホーム',
    dashboard: 'ダッシュボード',
    profile: 'プロフィール',
    settings: '設定',
    logout: 'ログアウト',
  },

  // Form validation
  validation: {
    required: 'この項目は必須です',
    emailFormat: '正しいメールアドレスを入力してください',
    minLength: '最小{min}文字で入力してください',
    maxLength: '最大{max}文字で入力してください',
    passwordTooWeak: 'パスワードが弱すぎます',
  },

  // Home page and chat components
  home: {
    // Tab menu
    tabMenu: {
      userView: 'USER VIEW',
      webBot: 'WEBボット',
      internalBot: '社内ボット',
      meetingNotes: '議事録作成',
      mySpace: 'マイスペース',
      logout: 'ログアウト',
      logoutConfirmTitle: 'ログアウト確認',
      logoutConfirmMessage: 'ログアウトしますか？',
      logoutCancel: 'いいえ',
      logoutConfirm: 'はい',
    },

    // Chat input
    chatInput: {
      placeholder: 'なんでも聞いてください',
    },

    // Chat messages
    chatMessage: {
      copy: 'コピー',
      helpful: '役にたつ',
      notHelpful: '役に立たない',
      download: 'ダウンロード',
      retry: '再試行',
      transcriptStart: 'ーーー　文字起こし開始　ーーー',
      transcriptEnd: 'ーーー　文字起こし終了　ーーー',
      helpQuestion:
        '何かご不明な点や、お手伝いできることはございますでしょうか。',
    },

    // Chat list
    chatList: {
      welcomeMessage:
        'こんにちは！今日はどのようなお悩みでご相談されましたか？',
      autoDeleteTimerHour:
        '文字起こしから1時間後、テキストは自動的に削除されます。',
      autoDeleteTimerMinutes: 'テキストは転写後60分で自動的に削除されます。',
      bulkDownload: '一括ダウンロード',
      downloadError: 'ダウンロードに失敗しました',
    },

    // Chat processing messages
    processing: {
      transcribing: '文字起こし中',
      uploadCompleted: '音声ファイルのアップロードが完了しました。',
    },

    // Chat frame
    chatFrame: {
      tabDisabledMessage: 'このタブは現在利用できません',
    },

    // File upload (Empty state)
    upload: {
      title: 'ファイルをアップロードして登録',
      dragText: 'ファイルを\nドラッグ＆ドロップ\nor',
      selectButton: 'ファイルを選択',
      fileLimit: '対象となるファイル:\nmp3・mp4・m4a・wav',
      autoDeleteInfo:
        'アップロードしたファイルはセッション終了時に自動削除されます',
      fileSizeError: '50MB以下のファイルを選択してください',
      fileTypeError: '対応形式（MP3, MP4）で再度お試しください',
      uploadSuccess: 'アップロードが完了しました',
      sizeLimit: '最大で50MB以内',
    },

    // Upload modal
    uploadModal: {
      title: '選択ファイル',
      uploadTitle: 'アップロード準備中',
      uploading: 'アップロード中...',
      delete: 'キャンセル',
      complete: '送信',
    },
  },
};
