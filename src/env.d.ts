interface ImportMetaEnv {
  // 在這裡繼續新增其他 VITE_ 開頭的環境變數型別
  readonly VITE_BACKEND_ENDPOINT: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
