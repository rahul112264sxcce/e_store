import { api } from "@/api-server/axios/axios";

type UploadImageResponse = {
  image_url: string;
  image_file_id: string;
};

export const uploadImage = async (
  file: File,
  folder: string = "/category-images"
) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<AxiosCustomResponse<UploadImageResponse>>(
    "/upload/image",
    formData,
    {
      params: { folder },
      headers: { "Content-Type": "multipart/form-data" },
    }
  );

  return response.data;
};

export const deleteImage = async (fileId: string) => {
  const response = await api.delete<AxiosCustomResponse<null>>(
    `/upload/image/${encodeURIComponent(fileId)}`
  );

  return response.data;
};
