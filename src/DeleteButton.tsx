import { useState } from "react";
import { getErrorMessage } from "./api/apiError";

type DeleteButtonProps = {
  onDelete: () => Promise<void>;
  alertMessage: string;
};

export default function DeleteButton({
  onDelete,
  alertMessage,
}: DeleteButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleDelete = async (): Promise<void> => {
    const ok = window.confirm(alertMessage);

    if (!ok) return;
    setIsDeleting(true);
    try {
      await onDelete();
      setApiError("");
    } catch (error) {
      console.error("削除に失敗しました", error);
      setApiError(getErrorMessage(error, "削除に失敗しました"));
    } finally {
      setIsDeleting(false);
    }
  };
  return (
    <>
      <button
        type="button"
        className="btn-danger"
        onClick={handleDelete}
        disabled={isDeleting}
      >
        {isDeleting ? "削除中…" : "削除"}
      </button>
      {apiError && <div className="error">{apiError}</div>}
    </>
  );
}
