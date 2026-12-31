"use client";

import { Trash2 } from "lucide-react";
import { deleteAction } from "@/app/admin/actions";

/**
 * Delete control rendered inside the editor form: submits to the delete
 * server action via formAction (nested <form> elements are invalid HTML),
 * after a confirmation prompt.
 */
export default function DeleteButton({
  collection,
  id,
  label,
}: {
  collection: string;
  id: string;
  label: string;
}) {
  return (
    <>
      <input type="hidden" name="collection" value={collection} />
      <input type="hidden" name="deleteId" value={id} />
      <button
        type="submit"
        className="btn btn-danger btn-sm"
        formAction={deleteAction}
        formNoValidate
        onClick={(e) => {
          if (!window.confirm(`Delete “${label}”? This cannot be undone.`)) {
            e.preventDefault();
          }
        }}
      >
        <Trash2 size={15} /> Delete
      </button>
    </>
  );
}
