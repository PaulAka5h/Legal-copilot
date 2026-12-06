"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { dictionaries, type Language } from "@/lib/i18n";

export function ResetPasswordButton({ language }: { language: Language }) {
  const copy = dictionaries[language].clientDetail;
  const [shown, setShown] = useState(false);

  return (
    <div className="reset-password">
      <button
        type="button"
        className="outline-button small"
        onClick={() => setShown(true)}
      >
        <Icon name="lock" size={15} />
        {copy.resetPassword}
      </button>
      {shown ? (
        <p className="reset-status" role="status">
          {copy.resetNotConfigured}
        </p>
      ) : null}
    </div>
  );
}
