import { useState } from "react";

type DeleteButtonProps = {
  onDelete: () => Promise<void>;
  alertMessage: string;
};

export default function DeleteButton({
  onDelete,
  alertMessage,
}: DeleteButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (): Promise<void> => {
    const ok = window.confirm(alertMessage);

    if (!ok) return;
    setIsDeleting(true);
    try {
      await onDelete();
    } catch (error) {
      alert("削除に失敗しました");
    } finally {
      setIsDeleting(false);
    }
  };
  return (
    <button
      type="button"
      className="btn-danger"
      onClick={handleDelete}
      disabled={isDeleting}
    >
      {isDeleting ? "削除中…" : "削除"}
    </button>
  );
}
