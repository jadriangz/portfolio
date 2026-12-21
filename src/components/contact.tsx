import { useTranslations } from "next-intl";
import { LINKEDIN_URL } from "@/config/site";

export function Contact() {
  const t = useTranslations("Contact");
  return (
    <p>
      <a href={LINKEDIN_URL} className="link">
        {t("linkedin")}
      </a>{" "}
      · {t("cv")}
    </p>
  );
}
