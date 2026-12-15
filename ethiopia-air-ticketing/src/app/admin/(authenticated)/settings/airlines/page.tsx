import SettingsCrud from "@/components/admin/SettingsCrud";

export default function AirlinesSettingsPage() {
  return (
    <SettingsCrud
      title="Airlines"
      entity="airlines"
      hasCodeField={true}
      uppercaseCode={true}
      codePlaceholder="e.g. ET"
    />
  );
}
