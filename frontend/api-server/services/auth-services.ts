import { api } from "@/api-server/axios/axios"

type ApiResponse<T> = {
  success: boolean
  message: string
  data: T
}

export type CompleteRegistrationPayload = {
  email: string
  first_name: string
  last_name?: string
  password: string
  confirm_password: string
}

export async function completeRegistration(payload: CompleteRegistrationPayload) {
  const response = await api.post<
    ApiResponse<{
      user_id: number
      access_token: string
      refresh_token: string
      token_type: string
      user: {
        id: number
        role: string
        first_name: string
        last_name?: string
        email: string
      }
    }>
  >("/auth/register", payload)
  return response.data
}

export type ChangePasswordPayload = {
  new_password: string
  confirm_password: string
}

export async function changePassword(payload: ChangePasswordPayload) {
  const response = await api.post<ApiResponse<{ user_id: number }>>(
    "/auth/change-password",
    payload
  )
  return response.data
}

export async function uploadProfileImage(file: File) {
  const formData = new FormData()
  formData.append("file", file)

  const response = await api.post<ApiResponse<{ profile_image: string }>>(
    "/auth/profile-image",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    }
  )
  return response.data
}

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong") {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: { data?: { message?: string } } }).response?.data?.message ===
      "string"
  ) {
    return (error as { response: { data: { message: string } } }).response.data.message
  }

  return fallback
}
