import type { Options } from 'element-plus'
/**
 * el-date-picker 彈窗的共用定位設定（全站統一使用）。
 *
 * Element Plus 預設的 preventOverflow 只處理水平方向，且彈窗必須貼著輸入框，
 * 小螢幕時上下兩側空間都不夠就會被視窗裁切。這裡開啟垂直方向的限制並允許脫離輸入框，
 * 讓彈窗一定留在視窗內（必要時會蓋住輸入框）。
 * 視窗矮到連整個面板都放不下的情況，由 main.css 讓面板可捲動。
 */
export type UseDatePickerPopper = () => {
  datePickerPopperOptions: Partial<Options>
}
export const useDatePickerPopper: UseDatePickerPopper = () => {
  const datePickerPopperOptions: ReturnType<UseDatePickerPopper>['datePickerPopperOptions'] =
    {
      modifiers: [
        {
          name: 'preventOverflow',
          options: { altAxis: true, tether: false, padding: 8 },
        },
      ],
    }

  return {
    datePickerPopperOptions,
  }
}
