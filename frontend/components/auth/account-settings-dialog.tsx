"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import {
  getApiErrorMessage,
  uploadProfileImage,
} from "@/api-server/services/auth-services";
import ChangePasswordForm from "@/components/auth/change-password-form";
import { validateProfileImage } from "@/components/auth/profile-image-validation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

type AccountSettingsTab = "profile" | "security";

type AccountSettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentImageUrl?: string;
  avatarFallback?: string;
};

export default function AccountSettingsDialog({
  open,
  onOpenChange,
  currentImageUrl,
  avatarFallback = "CN",
}: AccountSettingsDialogProps) {
  const { data: session, update } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<AccountSettingsTab>("profile");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setActiveTab("profile");
      setSelectedFile(null);
      setImageError("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
    onOpenChange(nextOpen);
  };

  const handleFileChange = (file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      setImageError("");
      return;
    }

    const validationError = validateProfileImage(file);
    if (validationError) {
      setSelectedFile(null);
      setImageError(validationError);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    setImageError("");
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      return;
    }

    setIsUploading(true);
    setImageError("");

    try {
      const result = await uploadProfileImage(selectedFile);
      await update({ image: result.data.profile_image });
      toast.success("Profile photo updated");
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      const message = getApiErrorMessage(error, "Unable to upload profile photo");
      setImageError(message);
      toast.error(message, { id: "profile-image-error" });
    } finally {
      setIsUploading(false);
    }
  };

  const displayImage =
    previewUrl || session?.user?.image || currentImageUrl;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Account settings</DialogTitle>
          <DialogDescription>
            Update your profile photo or change your password.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 border-b pb-2">
          <Button
            type="button"
            variant={activeTab === "profile" ? "default" : "ghost"}
            size="sm"
            className={cn("flex-1", activeTab !== "profile" && "text-muted-foreground")}
            onClick={() => setActiveTab("profile")}
          >
            Profile
          </Button>
          <Button
            type="button"
            variant={activeTab === "security" ? "default" : "ghost"}
            size="sm"
            className={cn("flex-1", activeTab !== "security" && "text-muted-foreground")}
            onClick={() => setActiveTab("security")}
          >
            Security
          </Button>
        </div>

        {activeTab === "profile" ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar className="size-16">
                <AvatarImage src={displayImage} alt={avatarFallback} />
                <AvatarFallback>{avatarFallback}</AvatarFallback>
              </Avatar>
              <div className="text-sm text-muted-foreground">
                JPG, PNG, or WebP up to 5 MB.
              </div>
            </div>

            <Field data-invalid={Boolean(imageError)}>
              <FieldLabel htmlFor="profile-image">Profile photo</FieldLabel>
              <input
                ref={fileInputRef}
                id="profile-image"
                type="file"
                accept="image/*"
                aria-invalid={Boolean(imageError)}
                className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm"
                onChange={(event) => {
                  handleFileChange(event.target.files?.[0] ?? null);
                }}
              />
              <div className="mt-2">
                <Button
                  type="button"
                  onClick={handleUpload}
                  disabled={isUploading || !selectedFile}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    "Upload photo"
                  )}
                </Button>
              </div>
              {imageError ? (
                <FieldDescription className="mt-2 text-destructive">
                  {imageError}
                </FieldDescription>
              ) : null}
            </Field>
          </div>
        ) : (
          <ChangePasswordForm
            showCancel={false}
            onSuccess={() => handleOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
