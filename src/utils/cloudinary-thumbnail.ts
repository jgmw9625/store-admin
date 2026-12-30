// 在 Cloudinary 網址插入轉換參數，列表只下載小圖
export const getThumbnailUrl = (url: string): string =>
  url.replace('/image/upload/', '/image/upload/c_fill,w_96,h_96,f_auto,q_auto/')
