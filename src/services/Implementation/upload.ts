import type { IUploadService } from '../upload'
import { request, type ApiResponse } from '../utils/fetch-request'

const CLOUDINARY_ENDPOINT: string = import.meta.env.VITE_CLOUDINARY_ENDPOINT

// 後端回傳的簽章資料（不含 API Secret）
type UploadSignature = {
  cloudName: string
  apiKey: string
  timestamp: number
  folder: string
  signature: string
}

export class UploadService implements IUploadService {
  uploadImage: IUploadService['uploadImage'] = async (params) => {
    // 1. 向後端要簽章
    const res = await request<ApiResponse<UploadSignature>>(
      '/uploads/signature',
      {
        method: 'POST',
        auth: true,
        body: JSON.stringify({ folder: params.type }),
      }
    )
    const { cloudName, apiKey, timestamp, folder, signature } = res.data

    // 2. 直接傳到 Cloudinary，簽章過的欄位要原封不動帶上
    const body = new FormData()
    body.append('file', params.file)
    body.append('api_key', apiKey)
    body.append('timestamp', String(timestamp))
    body.append('folder', folder)
    body.append('signature', signature)

    // 不是打自己的後端、也不能帶後台的 token，所以不用 request()
    const response = await fetch(
      `${CLOUDINARY_ENDPOINT}/${cloudName}/image/upload`,
      { method: 'POST', body }
    )
    if (!response.ok) throw new Error('圖片上傳失敗，請稍後再試')

    const result = (await response.json()) as { secure_url: string }
    return result.secure_url
  }
}

export const uploadService: IUploadService = new UploadService()
