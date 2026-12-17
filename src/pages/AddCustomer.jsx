import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import Header from "../components/ui/Header";
import Icon from "../components/ui/Icon";
import { useCustomers } from "../context/CustomersContext";
import { useToast } from "../context/ToastContext";
import { useTranslation } from "../hooks/useTranslation";
import { isValidOptionalPhPhone } from "../lib/validation";

export default function AddCustomer() {
  const navigate = useNavigate();
  const { addCustomer } = useCustomers();
  const { notify } = useToast();
  const { t, language } = useTranslation();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const trimmedName = name.trim().slice(0, 120);
    const trimmedPhone = phone.trim().slice(0, 30);
    const trimmedNotes = notes.trim().slice(0, 1000);

    if (!trimmedName) {
      notify(t("customerForm.nameRequired"), "error");
      return;
    }
    if (!isValidOptionalPhPhone(trimmedPhone)) {
      notify(
        language === "english"
          ? "Please enter a valid Philippine mobile number (e.g. 09171234567)."
          : "Maglagay ng wastong numero sa Pilipinas (hal. 09171234567).",
        "error"
      );
      return;
    }

    setSaving(true);
    try {
      const customer = await addCustomer({ name: trimmedName, phone: trimmedPhone, notes: trimmedNotes });
      notify(`${t("common.save")}d: ${customer.name}`);
      navigate("/customers");
    } catch (err) {
      if (import.meta.env.DEV) console.error("[data]", err);
      notify(t("common.error") + ": " + t("customerForm.save"), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Header title={t("customerForm.title")} subtitle={t("customerForm.subtitle")} back={() => navigate("/customers")} />
      <section className="content form-stack">
        <label className="field">
          <span>{t("customerForm.name")} <b>*</b></span>
          <input value={name} maxLength={120} onChange={(e) => setName(e.target.value)} placeholder={t("customerForm.nameExample")} autoFocus />
        </label>
        <label className="field">
          <span>{t("customerForm.phone")}</span>
          <input value={phone} maxLength={30} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder={t("customerForm.phonePlaceholder")} />
        </label>
        <label className="field">
          <span>{t("customerForm.notes")}</span>
          <textarea value={notes} maxLength={1000} onChange={(e) => setNotes(e.target.value)} placeholder={t("customerForm.notesPlaceholder")} rows={4} />
        </label>
        <div className="privacy-note">
          <Icon name="cloud" />
          <p>{t("customerForm.privacyNote")}</p>
        </div>
        <Button onClick={save} disabled={!name.trim() || saving}>
          {saving ? <><span className="spinner" />{t("customerForm.saving")}</> : t("customerForm.save")}
        </Button>
      </section>
    </div>
  );
}