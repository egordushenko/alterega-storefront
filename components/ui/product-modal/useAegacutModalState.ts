import { useEffect, useState } from "react";

import {
  type AegacutAction,
  type AegacutTerm,
  DEFAULT_AEGACUT_TERM,
  getAegacutTermsForAction,
  resolveAegacutTerm
} from "../../../lib/aegacutPlans";

export type AegacutLicenseTab = "new" | "renew";

const LICENSE_KEY_PATTERN = /^ACUT-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

export function normalizeAegacutRenewKeyInput(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9-]/g, "").replace(/\s+/g, "");
}

export function resolveAegacutModalAction(input: {
  isRenewFlow: boolean;
  licenseTab: AegacutLicenseTab;
}): AegacutAction {
  return input.isRenewFlow && input.licenseTab === "renew" ? "renew" : "buy";
}

export function parseAegacutRenewKey(value: string) {
  const normalizedKey = normalizeAegacutRenewKeyInput(value.trim());
  if (!normalizedKey) {
    return {
      normalizedKey,
      errorCode: "required" as const
    };
  }

  if (!LICENSE_KEY_PATTERN.test(normalizedKey)) {
    return {
      normalizedKey,
      errorCode: "invalid" as const
    };
  }

  return {
    normalizedKey,
    errorCode: null
  };
}

export function useAegacutModalState(input: {
  isAegacut: boolean;
  isRenewFlow: boolean;
  resetKey: string;
  onRenewModeOpen?: () => void;
  onTermSelect?: () => void;
}) {
  const [renewKey, setRenewKey] = useState("");
  const [renewError, setRenewError] = useState("");
  const [licenseTab, setLicenseTab] = useState<AegacutLicenseTab>("new");
  const [selectedTerm, setSelectedTerm] = useState<AegacutTerm>(DEFAULT_AEGACUT_TERM);
  const currentAegacutAction = resolveAegacutModalAction({
    isRenewFlow: input.isRenewFlow,
    licenseTab
  });
  const resolvedAegacutTerm = resolveAegacutTerm(selectedTerm, currentAegacutAction);
  const availableAegacutTerms = input.isAegacut
    ? getAegacutTermsForAction(currentAegacutAction)
    : [];

  useEffect(() => {
    setLicenseTab("new");
    setRenewKey("");
    setRenewError("");
    setSelectedTerm(DEFAULT_AEGACUT_TERM);
  }, [input.resetKey]);

  useEffect(() => {
    if (!input.isAegacut) {
      return;
    }
    const normalized = resolveAegacutTerm(selectedTerm, currentAegacutAction);
    if (normalized !== selectedTerm) {
      setSelectedTerm(normalized);
    }
  }, [currentAegacutAction, input.isAegacut, selectedTerm]);

  const handleLicenseTabChange = (nextTab: AegacutLicenseTab) => {
    setLicenseTab(nextTab);
    if (input.isAegacut && nextTab === "renew") {
      input.onRenewModeOpen?.();
    }
  };

  const handleRenewKeyChange = (nextValue: string) => {
    setRenewKey(normalizeAegacutRenewKeyInput(nextValue));
    if (renewError) {
      setRenewError("");
    }
  };

  const handleTermSelect = (term: AegacutTerm) => {
    setSelectedTerm(term);
    if (input.isAegacut) {
      input.onTermSelect?.();
    }
  };

  return {
    renewKey,
    renewError,
    licenseTab,
    selectedTerm,
    currentAegacutAction,
    resolvedAegacutTerm,
    availableAegacutTerms,
    setRenewError,
    handleLicenseTabChange,
    handleRenewKeyChange,
    handleTermSelect
  };
}
