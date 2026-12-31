export type IAwaken = {
  // 測試後端是否連通
  health: () => Promise<void>
}
