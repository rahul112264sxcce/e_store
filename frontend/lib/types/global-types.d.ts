type AxiosCustomResponse<T = unknown> = {
  success: boolean
  data: T
  message: string
}

type AxiosErrorResponse<T = unknown> = {
  success: boolean
  message: string
  error : T
}