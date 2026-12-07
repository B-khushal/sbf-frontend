import React, { useEffect, useState } from "react";
import { AlertTriangle, Loader2, ShieldAlert, Trash2, ArrowLeft, ArrowRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface ProductDeleteTarget {
  id: string;
  title: string;
  image?: string;
}

interface ProductDeleteConfirmDialogProps {
  open: boolean;
  targets: ProductDeleteTarget[];
  isDeleting?: boolean;
  onClose: () => void;
  onConfirmDelete: () => Promise<void> | void;
}

export const ProductDeleteConfirmDialog: React.FC<ProductDeleteConfirmDialogProps> = ({
  open,
  targets,
  isDeleting = false,
  onClose,
  onConfirmDelete,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [confirmText, setConfirmText] = useState("");

  useEffect(() => {
    if (!open) {
      setStep(1);
      setConfirmText("");
    }
  }, [open]);

  const count = targets.length;
  const isSingle = count === 1;
  const primary = targets[0];
  const isFinalUnlocked = confirmText.trim().toUpperCase() === "DELETE";

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && !isDeleting) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl border-slate-200 bg-white">
        {step === 1 ? (
          <>
            <DialogHeader className="space-y-2">
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Step 1 of 2 — First Confirmation</span>
              </div>
              <DialogTitle className="text-lg font-bold text-slate-900">
                {isSingle ? "Delete this product?" : `Delete ${count} selected products?`}
              </DialogTitle>
              <DialogDescription className="text-sm text-slate-600">
                {isSingle
                  ? "You are about to remove this product from your live storefront catalog. You will be asked to confirm one more time before deletion."
                  : `You are about to remove ${count} products from your live storefront catalog. You will be asked to confirm one more time before deletion.`}
              </DialogDescription>
            </DialogHeader>

            <div className="my-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3 max-h-44 overflow-y-auto space-y-2">
              {targets.slice(0, 6).map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                    <p className="text-[11px] font-mono text-slate-500 truncate">ID: {item.id}</p>
                  </div>
                </div>
              ))}
              {count > 6 && (
                <p className="text-xs font-medium text-slate-500 pt-1">
                  + {count - 6} more product{count - 6 > 1 ? "s" : ""}
                </p>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={isDeleting}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => setStep(2)}
                disabled={isDeleting || count === 0}
                className="gap-1.5"
              >
                <span>Continue to Final Confirmation</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader className="space-y-2">
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-rose-700">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Step 2 of 2 — Final Confirmation</span>
              </div>
              <DialogTitle className="text-lg font-bold text-rose-700">
                Permanently delete {isSingle ? `"${primary?.title}"` : `${count} products`}?
              </DialogTitle>
              <DialogDescription className="text-sm text-slate-600">
                This action <strong className="text-slate-900">cannot be undone</strong>. The product
                {isSingle ? "" : "s"} will be permanently removed from the live{" "}
                <strong className="text-slate-900">sbflorist.in</strong> catalog immediately.
              </DialogDescription>
            </DialogHeader>

            <div className="my-2 space-y-2">
              <label
                htmlFor="confirm-product-delete-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Type <span className="font-mono font-bold text-rose-700">DELETE</span> below to
                confirm permanent deletion:
              </label>
              <Input
                id="confirm-product-delete-input"
                type="text"
                autoComplete="off"
                autoFocus
                placeholder="Type DELETE to confirm"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && isFinalUnlocked && !isDeleting) {
                    e.preventDefault();
                    void onConfirmDelete();
                  }
                }}
                disabled={isDeleting}
                className="font-mono uppercase tracking-wider border-rose-200 focus-visible:ring-rose-500"
              />
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setConfirmText("");
                  setStep(1);
                }}
                disabled={isDeleting}
                className="gap-1"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
              <Button type="button" variant="outline" onClick={onClose} disabled={isDeleting}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={!isFinalUnlocked || isDeleting}
                onClick={() => void onConfirmDelete()}
                className="gap-1.5"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    <span>Permanently Delete</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ProductDeleteConfirmDialog;
