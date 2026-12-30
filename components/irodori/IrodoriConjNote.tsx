"use client";

import { useState } from "react";
import {
  ConjugationLab,
  SentenceChangeDemo,
  type ConjFormId,
} from "@/components/lesson/widgets";
import "@/components/lesson/lesson-v2.css";
import "@/components/lesson/lesson-session.css";
import "./irodori-conj-note.css";

export default function IrodoriConjNote({ forms }: { forms: readonly ConjFormId[] }) {
  const [active, setActive] = useState<ConjFormId>(forms[0]);
  const formId = forms.includes(active) ? active : forms[0];
  return (
    <div className="iro-conj">
      <SentenceChangeDemo form={formId} />
      <div className="iro-conj__lab">
        <ConjugationLab initialForm={formId} forms={forms} onFormChange={setActive} />
      </div>
    </div>
  );
}
