"use client";

import { useState } from "react";

/** The one button of the Discord example: a whitelist request, approved where it was asked. */
export default function Approve() {
  const [approved, setApproved] = useState(false);

  return approved ? (
    <span className="status" data-state="running" role="status">
      Approved: moss_fox is on the whitelist
    </span>
  ) : (
    <button type="button" className="pane-btn" onClick={() => setApproved(true)}>
      Approve
    </button>
  );
}
