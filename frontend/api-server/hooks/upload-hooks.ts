import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { deleteImage, uploadImage } from "../services/upload-services";

type UploadImageVariables =
  | File
  | {
      file: File;
      folder?: string;
    };

export const useUploadImage = () => {
  return useMutation<
    AxiosCustomResponse<{ image_url: string; image_file_id: string }>,
    AxiosError<AxiosErrorResponse>,
    UploadImageVariables
  >({
    mutationFn: (variables) => {
      if (variables instanceof File) {
        return uploadImage(variables);
      }

      return uploadImage(variables.file, variables.folder);
    },
  });
};

export const useDeleteImage = () => {
  return useMutation<
    AxiosCustomResponse<null>,
    AxiosError<AxiosErrorResponse>,
    string
  >({
    mutationFn: (fileId) => deleteImage(fileId),
  });
};