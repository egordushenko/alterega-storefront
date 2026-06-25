"use client";

import { buttonSecondary, cx } from "./buttonStyles";
import { useProductModal } from "./ProductModalProvider";

type ProductModalButtonProps = {
  productId: string;
  label: string;
  className?: string;
};

export default function ProductModalButton({
  productId,
  label,
  className
}: ProductModalButtonProps) {
  const { openModal } = useProductModal();

  return (
    <button
      type="button"
      className={cx(buttonSecondary, className)}
      onClick={() => openModal(productId)}
    >
      {label}
    </button>
  );
}
