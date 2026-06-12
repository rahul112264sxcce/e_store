"use client";

import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";

import { uploadImage } from "@/api-server/services/upload-services";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type CancelOrderDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: number | null;
  onConfirm: (payload: {
    proof_url: string;
    proof_type: "call_log" | "whatsapp";
  }) => Promise<void>;
  isLoading?: boolean;
};

export default function CancelOrderDialog({
  open,
  onOpenChange,
  orderId,
  onConfirm,
  isLoading = false,
}: CancelOrderDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [proofType, setProofType] = useState<"call_log" | "whatsapp">(
    "call_log"
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  const resetForm = () => {
    setProofType("call_log");
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrorMessage(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetForm();
    }
    onOpenChange(nextOpen);
  };

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    setErrorMessage(undefined);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      setErrorMessage("Please upload a call log or WhatsApp screenshot");
      return;
    }

    setIsUploading(true);
    setErrorMessage(undefined);

    try {
      const uploadResponse = await uploadImage(
        selectedFile,
        "/cancellation-proofs"
      );

      if (!uploadResponse.success || !uploadResponse.data?.image_url) {
        setErrorMessage("Failed to upload proof image");
        return;
      }

      await onConfirm({
        proof_url: uploadResponse.data.image_url,
        proof_type: proofType,
      });
      handleOpenChange(false);
    } catch {
      setErrorMessage("Failed to cancel order. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const busy = isLoading || isUploading;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            Cancel Order{orderId ? ` #${orderId}` : ""}
          </DialogTitle>
          <DialogDescription>
            Upload a call log screenshot or WhatsApp chat message as proof
            before cancelling this delivery.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Field>
            <FieldLabel>Proof type</FieldLabel>
            <Select
              value={proofType}
              onValueChange={(value) =>
                setProofType(value as "call_log" | "whatsapp")
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="call_log">Call log screenshot</SelectItem>
                <SelectItem value="whatsapp">WhatsApp chat message</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel>Proof image</FieldLabel>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="block w-full text-sm"
              onChange={(event) =>
                handleFileChange(event.target.files?.[0] ?? null)
              }
            />
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Cancellation proof preview"
                className="mt-3 max-h-48 rounded-lg border object-contain"
              />
            )}
          </Field>

          {errorMessage && (
            <p className="text-sm text-red-600">{errorMessage}</p>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={busy}
          >
            Close
          </Button>
          <Button variant="destructive" onClick={handleSubmit} disabled={busy}>
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Confirm Cancel"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
