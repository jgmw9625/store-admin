export type UploadType = 'goods'
export type IUploadService = {
  // 上傳圖片到 Cloudinary，回傳圖片網址
  uploadImage(_: { file: File; type: UploadType }): Promise<string>
}
